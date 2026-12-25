#!/bin/sh
# Kaynaktan yayin dosyalarini uretir: assets/zaman/u/. Adlar icerige gore degisir; eskiler iki gun kalir ki onbellekteki sayfa bozulmasin.
cd "$(dirname "$0")" && UC=${UC:-/home/claude/uc} && find ../u -name '*.js' -mtime +2 -delete 2>/dev/null; NODE_PATH=$UC/node_modules $UC/node_modules/.bin/esbuild uygulama.js --bundle --splitting --minify --format=esm --target=es2022 --outdir=../u --entry-names=[name]-[hash] --chunk-names=[name]-[hash] --external:../../kiyi-zaman/maplibre-gl.mjs --metafile=/tmp/zaman_meta.json --log-level=warning
