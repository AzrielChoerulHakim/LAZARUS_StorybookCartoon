# R10 local review

Chromium headless Linux, Playwright, local static build of 194fd83f43aa8f9c522057edd530fbf8121777eb

- Reviewed source diff against d67c0a3, no unrelated repository edits.
- Build, local assets and four core tests passed.
- Verified five chapters, three works and logo-only mascot.
- Tested logo placement, reverse scroll and restored section links.
- Checked six widths and short landscape in Chromium.
- Axe, keyboard, fallback and spacing checks. No claim of full WCAG certification.
- Compared before and after desktop and narrow compositions.
- Chapter links, design disclosures and skip link tested.
- Reduced motion and JS-disabled content tested.
- Nara and three projects remain labelled as fictional.
- Local illustrations and OFL fonts preserved.
- No third-party layout or visual assets adopted.
- Tab and Enter activated the skip link.
- Scene offsets stay at zero for reduced motion.
- Native links and disclosures work with JS disabled.
- 320px stacks all three process steps.
- 390px fits artwork and expanded notes.
- 844 by 390 uses nonsticky navigation.
- Home after End restores #home.
- Karya tap selected the portfolio.
- Native End reached the final scene.
- DOM retains introduction through contact.
- Lighthouse lab run recorded, CLS zero in preliminary run. No field pass claimed.
- Axe reported no text contrast violations.
- Derivative WebP sizes use existing project art only.
- Fourfold CPU slowdown emulation preserved chapter navigation.
- 1440 to 390 reflow kept the About link reachable.
- Direct process fragment landed below navigation.
- Browser Back returned from work to process.
- aria-current tracked all tested chapters.
- 85px header cleared by process at 87.78px.

No new remote scripts, data processing or auth changes. Outbound links target the studio. No independent review or field traffic measurement.

Browser provenance

Playwright, axe and Lighthouse ran on the production build from 30bcdab644ea1f1b08c1db9a79654769c44ea424. The reviewed commit only archives the old R9 audit. Rebuilding and comparing public/ recursively produced byte-identical output. Tests, assets, workflows and runtime files were unchanged. Static validation and four Node tests were rerun after archiving.

Final local Lighthouse mobile emulation scored 88 performance, 100 accessibility, 100 best practices and 100 SEO. LCP 3.2 s exceeded the 2.5 s objective, TBT 260 ms and CLS 0. No field INP. No production or external link uptime test.
PASS 320 568 reduce
PASS 320 568 no-preference
PASS 390 844 reduce
PASS 390 844 no-preference
PASS 640 800 reduce
PASS 640 800 no-preference
PASS 768 1024 reduce
PASS 768 1024 no-preference
PASS 1024 768 reduce
PASS 1024 768 no-preference
PASS 1440 900 reduce
PASS 1440 900 no-preference
PASS 844 390 reduce
PASS 844 390 no-preference
process [ 87.78125, 85 ]
contact [ 239.375, 85 ]
home [ 85, 85 ]
work [ 88.21875, 85 ]
process [ 87.78125, 85 ]
about [ 11.828125, -735.03125 ]
[]
