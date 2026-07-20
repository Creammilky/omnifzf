#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
VERSION="$(node -p "require('$ROOT/extension/manifest.json').version")"
DIST="$ROOT/dist"
OUTPUT="$DIST/omnifzf-v$VERSION.zip"

mkdir -p "$DIST"
rm -f "$OUTPUT"

cd "$ROOT/extension"
zip -q -r "$OUTPUT" manifest.json service-worker.js icons

echo "$OUTPUT"
