# Storybook Kartun — Buku kecil yang hidup (R10)

Independent illustrated portfolio demo for Lazarus Dev; fictional Nara and Pipit logo. Original portfolio artifacts retained; responsive local WebP scene artwork and locally hosted OFL fonts. Native scrolling, chapter orientation and bounded depth movement; fully readable with JS disabled. No runtime dependency.

Build: `sh scripts/build.sh`. Serve `python3 -m http.server 8000 --directory public`.
Static validation: `python3 tests/assets.py public`; browser: `npm install --no-save playwright && npx playwright install chromium && node tests/browser.mjs`.
See STORYBOOK_R9.md, design records and QA; R8 records archived under records/r8 and prior commits. Official direction foreshore / Storybook Kartun unchanged.
