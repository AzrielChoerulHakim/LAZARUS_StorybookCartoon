#!/bin/sh
# Shared static output for Vercel and GitHub Pages.
set -eu
cd "$(dirname "$0")/.."
rm -rf public
mkdir -p public
cp index.html style.css app.js public/
cp -R assets src public/
rm -f public/assets/fonts/*.ttf
touch public/.nojekyll
for file in index.html style.css app.js src/core/scroll-engine.js src/styles/world.css assets/world/morning.webp assets/world/journey.webp assets/world/workshop.webp assets/world/twilight.webp assets/pasar.svg assets/tumbuh.svg assets/jalan.svg assets/pipit.svg; do
  test -s "public/$file" || { echo "Missing public/$file" >&2; exit 1; }
done
