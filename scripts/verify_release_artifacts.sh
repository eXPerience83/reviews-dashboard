#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

version="$(node -p "require('./package.json').version")"
zip="dist/google-reviews-dashboard-v${version}.zip"
checksum="${zip}.sha256"

test -f "$zip"
test -f "$checksum"

# The distribution archive must contain precisely the standalone generator.
test "$(unzip -Z1 "$zip")" = "generar_dashboard.html"
unzip -t "$zip"

# Compare the actual extracted file, not only the ZIP metadata.
cmp generar_dashboard.html <(unzip -p "$zip" generar_dashboard.html)

# The checksum is distributed separately and must verify the ZIP.
(cd dist && sha256sum --check "google-reviews-dashboard-v${version}.zip.sha256")

# Packaging must not silently repair a stale checked-in generator.
git diff --exit-code -- generar_dashboard.html

echo "OK: ZIP, contenido, checksum y generador sincronizados (v${version})."
