# Development security checks

The application remains a standalone HTML file. Security tooling and the npm dependency SBOM are development evidence, not runtime dependencies or part of the release ZIP.

- **CI / test:** existing checks, npm audit, fail-closed review of npm lockfile license declarations and development-only dependency flags, CycloneDX development SBOM. Lockfile declarations are not an independent legal audit of package contents. The SBOM describes npm tooling, not all code/data incorporated into the HTML.
- **PR secret scan / pr-secrets:** pinned Gitleaks CLI, redacted output, isolated bare Git objects, embedded rules, no inherited exceptions. The scan covers reachable history of the tested PR merge result, not unrelated remote refs. Clean and deliberately synthetic regression fixtures check scanner operation and policy bypass handling.
- **Workflow Security:** actionlint, ShellCheck and offline zizmor with pinned tool versions. ShellCheck also inspects repository shell scripts.
- **Semgrep CE:** JavaScript source and build scripts, registry pack `p/javascript`, no account or cloud scan, metrics off. The rules are retrieved dynamically and may change; they are not copied into the repository or distributed. Python 3.14 is isolated to Semgrep until Python 3.15 compatibility is verified. Raw output and diagnostics stay in a private temporary directory on the runner and are removed on exit; public logs show only a fixed status and exit code. Reproduce failures privately to investigate. Neither CE nor a green scan guarantees absence of vulnerabilities.

CodeQL is not enabled: eligibility under the project's non-OSI license has not been established. Renovate owns dependency updates; Dependabot provides alerts. CodeRabbit complements but does not replace technical validation.

The active main ruleset requires `test`, `pr-secrets`, `actionlint`, `zizmor` and `semgrep`, all from GitHub Actions, with up-to-date branches. Do not suppress findings or weaken checks to obtain green CI. Renovate tracks ordinary tool versions; Gitleaks and ShellCheck remain owner-reviewed pins (see [development maintenance](DEVELOPMENT.md#mantenimiento-automático-de-dependencias)). No real data, secrets or private diagnostics in logs/artifacts.
