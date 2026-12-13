"""Offline regression tests for template mapping; never upload fixture reports."""

import os
import tempfile
import unittest
from pathlib import Path

from normalize_sarif import normalize, normalize_rule_severity
from verify_sarif import load, source_path


def loc(path, start, end=None):
    return {"physicalLocation": {
        "artifactLocation": {"uri": path, "uriBaseId": "%SRCROOT%"},
        "region": {"startLine": start, "endLine": end or start, "startColumn": 2, "endColumn": 5},
    }}


class MappingTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        cwd = Path.cwd()
        self.addCleanup(os.chdir, cwd)
        os.chdir(self.tmp.name)
        self.script = "inline.random/script.js"
        self.template = "app/templates/example.html"
        self.module = "app/assets/module.js"
        for path, content in (
            (self.script, "const text = 'é';\nrender(text);\n"),
            (self.template, "<html>\n<head>\n<script>const text = 'é';\nrender(text);\n</script>\n</head>\n</html>\n"),
            (self.module, "function render(text) {}\n"),
        ):
            Path(path).parent.mkdir(parents=True, exist_ok=True)
            Path(path).write_text(content, encoding="utf-8")
        self.entries = {self.script: {"source": self.template, "line": 3}}
        self.scanned = {self.script, self.module}
        self.tracked = {self.template, self.module}
        self.report = {"version": "2.1.0", "runs": [{"tool": {"driver": {"rules": [{"id": "test-rule"}]}}, "results": [{
            "ruleId": "test-rule",
            "message": {"text": "Synthetic finding"},
            "locations": [loc(self.script, 1, 2)],
            "fingerprints": {"matchBasedId/v1": "temporary-path"},
            "fixes": [{"description": {"text": "Do not export a synthetic fix"}}],
            "codeFlows": [{"threadFlows": [{"locations": [
                {"location": loc(self.module, 1), "nestingLevel": 0},
                {"location": loc(self.script, 2), "kinds": ["call"], "nestingLevel": 1},
            ]}]}],
        }]}]}

    def run_mapping(self, report=None):
        return normalize(report or self.report, self.entries, self.scanned, self.tracked)

    def test_severity_bands_without_changing_rules_or_findings(self):
        rules = [
            {"id": label, "properties": {"security-severity": label, "tags": ["security"]},
             "defaultConfiguration": {"level": "error"}}
            for label in ("CRITICAL", "High", "MEDIUM", "low")
        ]
        rules.extend([
            {"id": "numeric", "properties": {"security-severity": "9.8"}},
            {"id": "number", "properties": {"security-severity": 7.5}},
            {"id": "unspecified", "properties": {"precision": "high"}},
            {"id": "no-properties"},
        ])
        self.report["runs"][0]["tool"]["driver"]["rules"] = rules
        run = self.run_mapping()["runs"][0]
        updated = run["tool"]["driver"]["rules"]
        self.assertEqual([r["id"] for r in updated], [r["id"] for r in rules])
        self.assertEqual([r["properties"]["security-severity"] for r in updated[:6]],
                         ["10.0", "8.9", "6.9", "3.9", "9.8", "7.5"])
        for original, normalized in zip(rules[:4], updated[:4]):
            self.assertEqual(normalized["properties"]["opengrep-original-security-severity"],
                             original["properties"]["security-severity"])
            self.assertEqual(normalized["defaultConfiguration"], original["defaultConfiguration"])
            self.assertEqual(normalized["properties"]["tags"], original["properties"]["tags"])
        self.assertEqual(updated[6:], rules[6:])
        self.assertEqual(len(run["results"]), len(self.report["runs"][0]["results"]))
        self.assertEqual(rules[0]["properties"]["security-severity"], "CRITICAL")

    def test_info_retains_note_without_inventing_security_score(self):
        for label in ("INFO", "Info", "info"):
            with self.subTest(label=label):
                rule = {
                    "id": "informational",
                    "properties": {"security-severity": label, "tags": ["security"]},
                    "defaultConfiguration": {"level": "note"},
                }
                run = {"tool": {"driver": {"rules": [rule]}}}
                self.assertEqual(normalize_rule_severity(run), 1)
                self.assertEqual(rule["properties"], {
                    "opengrep-original-security-severity": label,
                    "tags": ["security"],
                })
                self.assertEqual(rule["defaultConfiguration"], {"level": "note"})
                self.assertEqual(normalize_rule_severity(run), 0)

    def test_info_with_noninformational_level_is_rejected(self):
        for level in ("warning", "error", None):
            with self.subTest(level=level), self.assertRaises(ValueError):
                normalize_rule_severity({"tool": {"driver": {"rules": [{
                    "id": "inconsistent",
                    "properties": {"security-severity": "INFO"},
                    "defaultConfiguration": {"level": level},
                }]}}})

    def test_reject_invalid_security_severity(self):
        for value in ("UNKNOWN", "NaN", "Infinity", "0", "10.1", -1, True, None):
            with self.subTest(value=value), self.assertRaises(ValueError):
                normalize_rule_severity({"tool": {"driver": {"rules": [
                    {"id": "bad", "properties": {"security-severity": value}},
                ]}}})

    def test_primary_and_cross_file_trace(self):
        output = self.run_mapping()
        result = output["runs"][0]["results"][0]
        self.assertEqual(result["locations"][0]["physicalLocation"], {
            "artifactLocation": {"uri": self.template, "uriBaseId": "%SRCROOT%"},
            "region": {"startLine": 3, "endLine": 4},
        })
        steps = result["codeFlows"][0]["threadFlows"][0]["locations"]
        self.assertEqual(steps[0]["location"]["physicalLocation"], loc(self.module, 1)["physicalLocation"])
        self.assertEqual(steps[1]["location"]["physicalLocation"]["region"], {"startLine": 4, "endLine": 4})
        self.assertEqual(steps[1]["kinds"], ["call"])
        self.assertNotIn("fingerprints", result)
        self.assertNotIn("fixes", result)
        self.assertIn("fingerprints", self.report["runs"][0]["results"][0])

    def test_reject_out_of_bounds_inline(self):
        self.report["runs"][0]["results"][0]["locations"] = [loc(self.script, 99)]
        with self.assertRaises(ValueError):
            self.run_mapping()

    def test_reject_untracked_destination(self):
        self.tracked.remove(self.template)
        with self.assertRaises(ValueError):
            self.run_mapping()

    def test_reject_unscanned_trace(self):
        steps = self.report["runs"][0]["results"][0]["codeFlows"][0]["threadFlows"][0]["locations"]
        steps[0]["location"] = loc("other.js", 1)
        with self.assertRaises(ValueError):
            self.run_mapping()

    def test_reject_unknown_uri_base(self):
        self.report["runs"][0]["results"][0]["locations"][0]["physicalLocation"]["artifactLocation"]["uriBaseId"] = "elsewhere"
        with self.assertRaises(ValueError):
            self.run_mapping()

    def test_standalone_primary_is_unchanged(self):
        self.report["runs"][0]["results"][0]["locations"] = [loc(self.module, 1)]
        result = self.run_mapping()["runs"][0]["results"][0]
        self.assertEqual(result["locations"][0], loc(self.module, 1))


def verify_actual_interfile(scratch):
    # Exercise the pinned scanner's real ES-module result and trace structure.
    # Wrap the existing synthetic modules in a synthetic HTML file, never app code.
    report = load(scratch / "reports" / "interfile.sarif")
    scanned = {source_path(p) for p in load(scratch / "interfile-enabled.json")["paths"]["scanned"]}
    render = ".github/sast/fixtures/interfile/render.js"
    caller = ".github/sast/fixtures/interfile/caller.js"
    assert {caller, render} <= scanned
    with tempfile.TemporaryDirectory(dir=".github/sast") as directory:
        template = Path(directory) / "synthetic-template.html"
        render_text = Path(render).read_text(encoding="utf-8")
        template.write_text("<html>\n<script>" + render_text + "</script>\n</html>\n", encoding="utf-8")
        dest = template.as_posix()
        output = normalize(report, {render: {"source": dest, "line": 2}}, scanned, (scanned - {render}) | {dest})
        hits = [h for h in output["runs"][0]["results"] if h["ruleId"] == "reviews-dashboard-imported-data-dom"]
        if len(hits) != 1:
            raise ValueError("Expected one real interfile fixture finding")
        hit = hits[0]
        primary = hit["locations"][0]["physicalLocation"]
        if primary["artifactLocation"]["uri"] != dest or primary["region"]["startLine"] != 4:
            raise ValueError("Unexpected relocated fixture primary location")
        # A trace may cross from the caller to the relocated sink.
        paths = {
            step["location"]["physicalLocation"]["artifactLocation"]["uri"]
            for flow in hit.get("codeFlows", [])
            for thread in flow["threadFlows"]
            for step in thread["locations"]
        }
        if not {caller, dest} <= paths or render in paths:
            raise ValueError("Unexpected relocated fixture trace")
    print("SARIF_REAL_FIXTURE primary and cross-file trace mapped")


if __name__ == "__main__":
    import sys

    scratch = Path(sys.argv[1])
    suite = unittest.defaultTestLoader.loadTestsFromTestCase(MappingTests)
    result = unittest.TextTestRunner(verbosity=1).run(suite)
    if not result.wasSuccessful():
        raise SystemExit(1)
    verify_actual_interfile(scratch)
