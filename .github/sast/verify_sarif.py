"""Offline primary-location parity for Opengrep JSON and SARIF.

No upload or schema certification is performed here.
Keep messages bounded: do not print scanner payloads or source snippets.
"""

import json
import sys
from collections import Counter
from pathlib import Path, PurePosixPath


def load(path):
    with Path(path).open(encoding="utf-8") as file:
        return json.load(file)


def source_path(value):
    path = PurePosixPath(value)
    if path.is_absolute():
        path = path.relative_to("/workspace")
    if not path.parts or ".." in path.parts or any(
        char in value for char in ("\\", ":", "%", "?", "#")
    ):
        raise ValueError("Unexpected report path")
    return path.as_posix()


def key(rule, path, line):
    if not isinstance(rule, str) or not rule or type(line) is not int or line < 1:
        raise ValueError("Invalid finding identity")
    return rule, source_path(path), line


def verify(json_file, sarif_file, roots):
    report = load(json_file)
    sarif = load(sarif_file)
    if report["errors"] or sarif["version"] != "2.1.0" or len(sarif["runs"]) != 1:
        raise ValueError("Unexpected report format or scanner error")
    run = sarif["runs"][0]
    driver = run["tool"]["driver"]
    if driver["name"] != "Opengrep":
        raise ValueError("Unexpected SARIF tool")
    rule_ids = [rule["id"] for rule in driver["rules"]]
    if not rule_ids or len(rule_ids) != len(set(rule_ids)):
        raise ValueError("Missing or duplicate SARIF rule IDs")
    scanned = {source_path(path) for path in report["paths"]["scanned"]}
    if not scanned or any(not path.startswith(roots) for path in scanned):
        raise ValueError("Unexpected scanned path")
    json_hits = Counter(
        key(hit["check_id"], hit["path"], hit["start"]["line"])
        for hit in report["results"]
    )
    sarif_hits = Counter()
    for hit in run["results"]:
        if len(hit["locations"]) != 1 or hit.get("suppressions"):
            raise ValueError("Unexpected SARIF locations or suppressions")
        physical = hit["locations"][0]["physicalLocation"]
        item = key(
            hit["ruleId"],
            physical["artifactLocation"]["uri"],
            physical["region"]["startLine"],
        )
        if item[0] not in rule_ids or item[1] not in scanned:
            raise ValueError("Unexpected SARIF rule or primary location")
        sarif_hits[item] += 1
    if json_hits != sarif_hits:
        raise ValueError("SARIF and JSON findings differ")
    print(f"SARIF parity: {Path(json_file).stem} rules={len(rule_ids)} findings={sum(sarif_hits.values())}")
    return scanned


def verify_inline_map(manifest, inline, scanned):
    entries = load(manifest)
    actual = {path.as_posix() for path in inline.glob("*.js")}
    if not entries or set(entries) != actual or not actual <= scanned:
        raise ValueError("Incomplete inline source mapping")
    templates = {
        "app/generator/generar_dashboard.template.html",
        "app/templates/storeDashboard.template.html",
    }
    mapped = set()
    for filename, entry in entries.items():
        source = entry["source"]
        if source not in templates:
            raise ValueError("Unexpected template source")
        html = Path(source).read_text(encoding="utf-8")
        start, end = entry["start"], entry["end"]
        if not (type(start) is int and type(end) is int and 0 <= start < end <= len(html)):
            raise ValueError("Invalid template span")
        if Path(filename).read_text(encoding="utf-8") != html[start:end]:
            raise ValueError("Extracted script does not match source span")
        if entry["line"] != html.count("\n", 0, start) + 1:
            raise ValueError("Invalid source line")
        if entry["column"] != start - html.rfind("\n", 0, start):
            raise ValueError("Invalid source column")
        mapped.add(source)
    if mapped != templates:
        raise ValueError("Missing executable template")
    print(f"INLINE_MAP scripts={len(entries)} templates={len(mapped)}")
    return entries


def main():
    scratch, inline = map(Path, sys.argv[1:])
    reports = scratch / "reports"
    fixtures = (".github/sast/fixtures/",)
    verify(scratch / "fixtures.json", reports / "direct.sarif", fixtures)
    verify(scratch / "interfile-enabled.json", reports / "interfile.sarif", fixtures)
    scanned = verify(
        scratch / "scan.json",
        reports / "source.sarif",
        ("app/assets/", "scripts/", inline.as_posix() + "/"),
    )
    entries = verify_inline_map(scratch / "inline-map.json", inline, scanned)
    from normalize_sarif import prepare
    import subprocess

    tracked = {p.decode("utf-8") for p in subprocess.check_output(["git", "ls-files", "-z", "--", "app", "scripts"]).split(b"\0") if p}
    prepare(scratch, entries, scanned, tracked)


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, TypeError, KeyError, IndexError):
        raise SystemExit("SARIF parity or inline mapping validation failed; reproduce privately.") from None
