#!/bin/sh
# Shared static output for Vercel and GitHub Pages.
set -eu
cd "$(dirname "$0")/.."
mkdir -p public/assets
cp index.html style.css app.js public/
cp assets/*.svg public/assets/
touch public/.nojekyll
for file in index.html style.css app.js assets/landscape.svg assets/studio.svg assets/farewell.svg assets/pasar.svg assets/tumbuh.svg assets/jalan.svg assets/pipit.svg assets/paper.svg assets/verge.svg; do
  test -s "public/$file" || { echo "Missing public/$file" >&2; exit 1; }
done
