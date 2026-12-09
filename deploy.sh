#!/bin/sh
# Publish site/ to GitHub Pages: copies it (without the live-class pages, which need the local relay)
# onto the gh-pages branch and pushes. Run from this folder after committing to main.
set -e
cd "$(dirname "$0")"
tmp=$(mktemp -d)
cp -R site "$tmp/public"
rm -rf "$tmp/public/live"
touch "$tmp/public/.nojekyll"
cd "$tmp/public"
git init -q -b gh-pages
git add -A
git -c user.name="$(git -C "$OLDPWD" config user.name)" -c user.email="$(git -C "$OLDPWD" config user.email)" commit -q -m "Publish site"
git push -q -f "$(git -C "$OLDPWD" remote get-url origin)" gh-pages
rm -rf "$tmp"
echo "Published. It can take a minute to appear."
