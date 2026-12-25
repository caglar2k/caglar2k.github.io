#!/bin/sh
# Kaynaktan yayin dosyalarini uretir: assets/zaman/u/. three.js ve esbuild /home/claude/uc/node_modules'ta.
cd "$(dirname "$0")" && UC=${UC:-/home/claude/uc} && rm -f ../u/*.js && NODE_PATH=$UC/node_modules $UC/node_modules/.bin/esbuild uygulama.js --bundle --splitting --minify --format=esm --target=es2022 --outdir=../u --entry-names=[name]-[hash] --chunk-names=[name]-[hash] --external:../../kiyi-zaman/maplibre-gl.mjs --log-level=warning && ls -la ../u
