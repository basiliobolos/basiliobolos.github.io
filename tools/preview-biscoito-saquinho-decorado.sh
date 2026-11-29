#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

NATAL_PREVIEW=1 \
NATAL_PRODUCT_LAYOUTS=biscoito-saquinho-decorado \
node tools/gerar.js

printf 'Prévia: http://127.0.0.1:8080/natal/biscoito-saquinho-decorado/\n'
exec python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
