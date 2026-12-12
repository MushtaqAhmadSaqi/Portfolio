# 04 · Field Notes homepage

12 December 2026 · Phase 3 · [System](01-DESIGN-SYSTEM.md) · [Roadmap](02-ROADMAP.md) · [Evidence log](03-PROGRESS.md)

## Page structure

Astro renders the page and the six project links at build time. The name, image, story, proof, media controls and contact links are available without the command palette or a client-rendered application.

| Owner | Responsibility |
|---|---|
| `src/layouts/Notebook.astro` | Global landmarks, skip link, responsive MA wordmark, navigation, theme, command shortcut, footer, metadata and existing motion setup. Home section observation marks Work and Contact. A case marks Work and About marks itself. |
| `src/pages/index.astro` | Reading order, portrait, professional timeline, approach and lab. Keeps `#top`, `#work`, `#experience`, `#approach`, `#lab-log` and `#contact`. Adds `#showreel`. |
| `src/components/HomeIntro.astro` | Internship status, personal name, role, student context, two products, primary Work link, build-selected résumé, time and showreel shortcut. The local clock uses Asia/Karachi and falls back to UTC+5. |
| `src/pages/ridge-[theme].svg.ts` and `src/lib/themes.ts` | Static ridge illustration generated for each palette. The drawing references Skardu through layered contours, cool linework and an apricot sun. It is an imagined study with no elevation, geographic or survey claims. CSS selects the theme asset. No animation loop. |
| `src/lib/projects.ts` and `src/content.config.ts` | Order by unique two-digit index. Validate slugs, links, screenshots and alt text. Timeline and diagram are optional. Existing diagrams still require four nodes. Notebook JSON, commands, next links and Home share the order. |
| `src/components/SelectedWork.astro` and `ProjectPreview.astro` | One list item per featured entry with a stretched title link, a separately focusable external link, optional fixture graphic or responsive product image. Keep the external hit area above the title link. Secondary projects use plain links. |
| `src/components/Showreel.astro` | Shared with About. The checked-in poster, native controls, text description and 16:9 video retain the existing 14-second cut. Home includes a direct MP4 link. The hero link scrolls to the stage and starts playback on intent. Without JS the same anchor opens the stage and the controls work independently. |
| `src/data/profile.ts`, `Contact.astro` | Profile, public contacts, timeline, lab and existing build-time PDF/WebP selection. The configured Formspree branch retains its submission and failure paths. Without a form ID the user opens an email draft. The site never announces delivery from that branch. |
| `src/styles/home.css` and `notebook.css` | Page composition and shared geometry respectively. Reuse the Phase 2 type, material and focus tokens. Reserve the only scrolled backdrop blur for the header. |

## Editorial decisions

Lead with Mushtaq Ahmad and his undergraduate status. Pair developer tooling with an education product in the introduction. The portrait and route from Skardu through Karachi to Islamabad accompany the MDCAT origin story. The experience list distinguishes a course, frontend internship, backend track, co-founding work, graphics leadership and BS studies. Longer interests and skills remain on About.

The lab follows the project decisions. Its example weights stay with the sentence “I build tools for how we learn.” Readers can select a token or open individual experiment notes. Preserve the keyboard control and the distinction between hypotheses and results.

| Project | Evidence and constraint |
|---|---|
| [PromptDiet](https://github.com/MushtaqAhmadSaqi/PromptDiet) | The repository README reports 401 input lines and 13 output lines for its Webpack and Jest fixture. The abstract stream illustrates compression. It is neither a UI screenshot nor a per-line plot. Keep counts separate from time, token, cache-hit and cost claims. No benchmark was rerun. Link to source until a public app is verified. |
| [OpenPrep](https://openprep.com.pk/) | Existing owner-supplied case and diagram support 12,100+ MCQs, timed mocks and device-first recovery. Keep Mehdi Ali Qoli credited. Do not sum rounded track counts or imply fully offline operation. Existing track-selection screenshot. |
| [COMSATSPrepHub](https://comsatsprephub.vercel.app/) | Existing quiz capture, past papers, GPA/CGPA and Gemini validation from the project. NAT calculator scope comes from the owner brief. Confirm exact inputs before a detailed walkthrough. |
| [ReGongches](https://regongches.store/) | Real storefront captured at 1350 × 850 on 12 December 2026. The responsive derivatives are 540 and 1080 px AVIF/WebP under `public/media/`. Custom WordPress and WooCommerce scope comes from the brief. No conversion, analytics or security claims. |

The new short MDX notes use supported scope and omit unverified dates. The six internal project destinations remain accessible through native links, next-case traversal, search and the terminal. The command palette also exposes Home and the reel. EduLearn and Hotel Management System retain their full pages.

## Responsive behavior

- At 1024 px and above the 1200 px shell holds an equal split intro, a left-aligned name and a technical illustration. Project copy and image alternate in a 5:7 ratio. The first project pairs a benchmark with engineering context. The last image is edge-to-edge within its figure.
- From 768–1023 px, keep paired columns with smaller type and tighter gaps. Use equal project columns and allow labels to wrap.
- Below 768 px, stack introduction, visual and media link, then present every project in copy-first order at the full content width. Stack the experience rows, reel and contact form. The navigation collapses the name and separate Home label at 42rem. The accessible MA link stays visible. Keep direct links and both tools within reach.
- The first-screen goal is visible identity, work access and the opening decision. The screenshot captures below use settled layout and local time. The older baseline captures remain unchanged.

## Verification

[Ink desktop](phase-3/dark-1440.jpg) · [Paper desktop](phase-3/light-1440.jpg) · [Ink phone](phase-3/dark-360.jpg) · [Paper phone](phase-3/light-360.jpg) · [Full desktop](phase-3/dark-1440-full.jpg) · [Full phone](phase-3/light-360-full.jpg)

The production build generated ten pages, six projects and nine share images. Type checking passed for 44 files. The 44 Chrome accessibility scans reported zero violations. The 360 px first title is 134 px higher than in Phase 1. No horizontal overflow appeared in the responsive checks. View the [390 px](phase-3/dark-390.jpg), [768 px](phase-3/dark-768.jpg), [1024 px](phase-3/light-1024.jpg) and [1920 px](phase-3/light-1920.jpg) captures.

Use the [local QA setup](03-PROGRESS.md#command-palette-measurements) with `npm run typecheck`, `npm run build` and a separate production preview. Run `node scripts/qa/site.mjs` for the route and accessibility matrix, then `node scripts/qa/home.mjs` for Home navigation, order, media, résumé and notebook checks. The [Phase 3 evidence log](03-PROGRESS.md#phase-3-evidence-log) records this build’s results and limits.

## Next boundaries

Phase 4 should expand PromptDiet and ReGongches from their current short notes only after confirming exact roles, dates, benchmark revision and method, and storefront design and media attribution. Check current OpenPrep track wording and recovery steps, capture the COMSATSPrepHub NAT flow, and expand About with the remaining story and interests. Preserve old links, captions, diagrams and native fallbacks.

Phase 5 owns the palette performance exceptions, any advanced motion, the cinematic player and a possible updated reel. The existing reel predates the new featured order. Review its frames and text alternative together before changing either. No Remotion render or site deployment was requested.
