"""Normalize Opengrep SARIF locations to tracked sources before future upload."""

import copy
import re
from pathlib import Path

from verify_sarif import source_path


# GitHub expects numeric strings, while the pinned upstream pack uses labels.
# Conservative upper endpoints of GitHub's documented severity bands.
# These are compatibility scores, not independently calculated CVSS scores.
SEVERITY_BANDS = {
    "CRITICAL": "10.0",
    "HIGH": "8.9",
    "MEDIUM": "6.9",
    "LOW": "3.9",
}


def normalize_rule_severity(run):
    converted = 0
    for rule in run["tool"]["driver"]["rules"]:
        props = rule.get("properties", {})
        if "security-severity" not in props:
            continue
        value = props["security-severity"]
        if type(value) not in (str, int, float):
            raise ValueError("Invalid security severity type")
        text = str(value).strip()
        score = SEVERITY_BANDS.get(text.upper())
        if text.upper() == "INFO":
            # GitHub has no numeric informational severity band.
            # Accept INFO only for an existing informational default level.
            if rule.get("defaultConfiguration", {}).get("level") != "note":
                raise ValueError("INFO severity requires a note-level rule")
            props["opengrep-original-security-severity"] = value
            del props["security-severity"]
            converted += 1
        elif score is not None:
            props["opengrep-original-security-severity"] = value
            props["security-severity"] = score
            converted += 1
        else:
            # Preserve genuine numeric scores; fail closed on unknown labels,
            # non-finite numbers and values outside GitHub's documented range.
            if not re.fullmatch(r"[0-9]+(?:\.[0-9]+)?", text) or not 0 < float(text) <= 10:
                raise ValueError("Unsupported SARIF security severity")
            props["security-severity"] = text
    return converted


def mapped_region(region, entry, script):
    # Opengrep forwards its parser columns; do not assume Unicode column units.
    # Preserve exact line spans, omitting columns for relocated inline regions.
    start, end = region["startLine"], region.get("endLine", region["startLine"])
    line_count = script.count("\n") + 1
    if type(start) is not int or type(end) is not int or not 1 <= start <= end <= line_count:
        raise ValueError("Invalid inline region")
    offset = entry["line"] - 1
    return {"startLine": start + offset, "endLine": end + offset}


def normalize(report, inline_map, scanned, tracked):
    """Use only the location structures emitted by the pinned scanner.

    The caller must have verified the JSON/SARIF parity and inline map.
    No fixes or extracted-source snippets are exported.
    """
    output = copy.deepcopy(report)
    run = output["runs"][0]
    normalize_rule_severity(run)
    run["originalUriBaseIds"] = {"%SRCROOT%": {"uri": Path.cwd().resolve().as_uri() + "/"}}
    # The pinned emitter does not use a run artifact table or indexed references.
    if run.get("artifacts"):
        raise ValueError("Unexpected SARIF artifact table")

    def relocate(node):
        physical = node["physicalLocation"]
        artifact = physical["artifactLocation"]
        if "index" in artifact or artifact.get("uriBaseId") not in (None, "%SRCROOT%"):
            raise ValueError("Unexpected SARIF artifact reference")
        path = source_path(artifact["uri"])
        if path not in scanned:
            raise ValueError("Unscanned SARIF location")
        region = physical["region"]
        entry = inline_map.get(path)
        if entry:
            script = Path(path).read_text(encoding="utf-8")
            region = mapped_region(region, entry, script)
            path = entry["source"]
        else:
            # Keep original coordinates for tracked standalone source.
            region = {name: region[name] for name in (
                "startLine", "endLine", "startColumn", "endColumn"
            ) if name in region}
            start = region["startLine"]
            end = region.get("endLine", start)
            if type(start) is not int or type(end) is not int or not 1 <= start <= end:
                raise ValueError("Invalid source region")
        if path not in tracked or not Path(path).is_file() or Path(path).is_symlink():
            raise ValueError("SARIF destination is not a tracked regular file")
        if region.get("endLine", region["startLine"]) > Path(path).read_text(encoding="utf-8").count("\n") + 1:
            raise ValueError("SARIF region exceeds source")
        return {"physicalLocation": {
            "artifactLocation": {"uri": path, "uriBaseId": "%SRCROOT%"},
            "region": region,
        }}

    normalized = []
    for hit in run["results"]:
        if len(hit["locations"]) != 1 or hit.get("suppressions"):
            raise ValueError("Unexpected SARIF locations or suppressions")
        # Rebuild the supported result rather than copying stale paths, fixes,
        # scanner snippets, or fingerprints tied to random extraction filenames.
        result = {
            "ruleId": hit["ruleId"],
            "message": hit["message"],
            "locations": [relocate(hit["locations"][0])],
        }
        for field in ("level", "kind", "ruleIndex"):
            if field in hit:
                result[field] = hit[field]
        if hit.get("relatedLocations"):
            result["relatedLocations"] = []
            for loc in hit["relatedLocations"]:
                mapped = relocate(loc)
                if "id" in loc:
                    mapped["id"] = loc["id"]
                result["relatedLocations"].append(mapped)
        flows = []
        for flow in hit.get("codeFlows", []):
            threads = []
            for thread in flow["threadFlows"]:
                steps = []
                for step in thread["locations"]:
                    mapped = relocate(step["location"])
                    # Upstream flow messages contain snippet text and temporary
                    # paths. Keep ordered locations and structural trace metadata.
                    mapped["message"] = {"text": "Data flow step"}
                    new_step = {"location": mapped}
                    for field in ("kinds", "nestingLevel", "executionOrder"):
                        if field in step:
                            new_step[field] = step[field]
                    steps.append(new_step)
                threads.append({"locations": steps})
            flows.append({"threadFlows": threads})
        if flows:
            result["codeFlows"] = flows
        # GitHub upload-sarif generates partialFingerprints against the tracked
        # source when absent. Nonempty alert deduplication needs hosted evidence.
        normalized.append(result)
    run["results"] = normalized
    return output


def prepare(scratch, inline_map, scanned, tracked):
    from verify_sarif import load
    import json

    report = load(scratch / "reports" / "source.sarif")
    output = normalize(report, inline_map, scanned, tracked)
    with (scratch / "reports" / "source-normalized.sarif").open("w", encoding="utf-8") as file:
        json.dump(output, file, ensure_ascii=False)
    print(f"SARIF_NORMALIZED findings={len(output['runs'][0]['results'])}")
