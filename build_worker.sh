#!/bin/sh
# Copies only what the live tools need into dist/ (the live pages, the question bank, the answer checker, pictures, QR code).
# The rest of the revision site stays on GitHub Pages. Run before `npx wrangler dev` or `npx wrangler deploy`.
set -e
cd "$(dirname "$0")"
rm -rf dist && mkdir -p dist
cp -R site/live dist/live
mkdir -p dist/vendor dist/data
cp site/vendor/qrcode.js dist/vendor/
cp site/data/bank.js dist/data/
for f in check.js plain_feedback.js; do cp "site/$f" dist/; done
grep -rhoE '(src|href)="\.\./[^"]+"' site/live/*.html | sort -u | sed 's/^[a-z]*="\.\.\///; s/"$//' | while read -r p; do
  [ -e "dist/$p" ] || { mkdir -p "dist/$(dirname "$p")"; cp "site/$p" "dist/$p"; }
done
[ -d site/img ] && cp -R site/img dist/img
printf '<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=live/join.html"><a href="live/join.html">Join a class question</a>' > dist/index.html
echo "dist/ ready: $(find dist -type f | wc -l | tr -d ' ') files, $(du -sh dist | cut -f1)"
