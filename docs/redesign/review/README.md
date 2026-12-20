# Mushtaq Ahmad · Portfolio review

[Ink desktop capture](dark-1440-hero.jpg) · [Paper desktop capture](light-1440-hero.jpg)

## What changed on screen

| Area | Problem observed | Design response |
| --- | --- | --- |
| Hero | The previous introduction gave the name, technical labels and controls similar weight. The terrain lost definition against the page. | Set the name in Inter and italic Instrument Serif, then lead with the role and a brief account of Skardu, COMSATS and the two projects. Pair the name with an open contour drawing that retains depth in both palettes. |
| Navigation | The header competed with content at smaller widths. The menu needed reliable keyboard focus and a clear way back. | Give the menu its own mobile dialog, large section links, a visible current location and direct access to theme and résumé. Restore focus on dismissal. |
| Selected work | Repeated framing and generic headings made the products hard to distinguish. | Start each showcase with its product name. Pair PromptDiet with a log comparison, OpenPrep with practice and recovery, COMSATSPrepHub with validation, and ReGongches with its storefront views. |
| Archive and case studies | The floating preview started with an empty image. Long titles, architecture connectors and labels competed for space on phones. | Initialize the preview with a real asset, fit the long title at each breakpoint, and mark the selected diagram node. Simplify connectors when the diagram wraps. |
| Showreel | The play control obscured the poster. A hidden video could request the poster at startup. | Move the control aside and assign the theater poster on demand. Keep native video controls available as a fallback. |
| About | A map outline implied geographic precision and distracted from the reason for OpenPrep. | Use a schematic route linking Skardu, Karachi and Islamabad. Put exam preparation and the scattered practice material at the center of the story. |
| Experience, tools and principles | Repeated cards and claims about verification diluted the evidence. | Keep dates and project links visible, shorten the labels, and organize engineering decisions in rows with a sequence of steps. |
| Lab | The matrix hid columns at 320px. Reset and tab controls competed for space. | Fit all seven tokens and their weights at once. Separate the mobile controls, support keyboard navigation and keep the selected cell visible. |
| Contact | The closing line and decorative curves could have belonged to any developer. | Ask directly about internships, repeat the Skardu contours, and state where the email draft opens. Keep copy, social and résumé links available. |

The terrain is an artistic study. Its static SVG and canvas share the same elevation model. Mesh samples are reused, animation stops when settled or off screen, and the reduced-motion version keeps the static relief. The previous custom cursor and full-page grain were removed.

## Verification

Chrome rendered both themes at 1440×900, 1920×1080, 1280×800, 1024×768, 768×1024, 390×844, 375×812 and 320×568. At the shortest height, the introduction and actions fit first and scrolling reveals the full terrain.

| Check | Observed result |
| --- | --- |
| Astro build and diagnostics | 12 static pages, 63 files checked, zero errors, warnings or hints. The project has no lint script. |
| Accessibility | 52 automated axe scans with zero reported violations. Checked skip navigation, dialog focus, keyboard tabs, reduced motion and JavaScript-disabled paths. A screen reader audit remains separate. |
| Layout and security headers | 245 responsive checks with no page overflow or skipped heading levels. No CSP violations on six tested routes under the local policy. |
| Navigation | 103 internal destinations and anchors passed. 14 of 15 external HTTPS links returned 200. LinkedIn returned 999 and remains unverified. |
| Case studies | Seven case studies and 96 diagram node checks passed. The COMSATSPrepHub heading fit on one line at all eight widths. |
| Interactions | Tested menu, theme persistence, command search and terminal, showreel playback, theater controls, demos, archive filters, lab export, static terrain and résumé access. Used a stub for clipboard writes and intercepted success and failure responses for the contact form. No messages were sent. |
| Local Lighthouse | Isolated mobile performance 99, LCP 1.93 s, CLS 0, blocking time 43 ms. Desktop performance 100, LCP 0.45 s, CLS 0.0014, blocking time 0 ms. Accessibility, best practices and SEO scored 100 on both. An earlier mobile run during concurrent checks scored 66. Production field metrics remain unknown. |
| Command palette | With 4× CPU throttling and six samples per input method, opening took 80 ms by touch, 40 ms by click and 184 ms by keyboard at the 75th percentile. The slowest keyboard sample took 344 ms. This is a small local diagnostic. |

The tests used desktop Chrome with emulated viewports and touch. Safari, Firefox and physical phones remain unverified. The revised showreel opens on the current homepage and cycles through all three terrain modes. The current résumé is a WebP image. A text-accessible PDF can replace it at `public/resume.pdf`. Direct form delivery is optional through `PUBLIC_FORMSPREE_ID`.

## Repeating the checks

Use Node 22.12 or higher. Run `npm ci`, `npm run typecheck`, `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4330`. The preview port matches the QA scripts. In another terminal, set `CHROME_PATH` to the Chrome executable and `QA_MODULES` to a directory containing a separate installation of `playwright-core` and `axe-core`. No test dependencies were added to the site.

```sh
for suite in home demos cases site phase5 phase6 palette palette-trace
do
  node "scripts/qa/$suite.mjs" || exit 1
done
```

For local development, run `npm run dev`. For Vercel, build with `npm run build` and use `dist/` as the output directory. Keep `vercel.json` for the response headers. Verify the production origin in `astro.config.mjs` if the domain changes.
