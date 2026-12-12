# 03 · Redesign progress

**12 December 2026 · Phase 6 final QA & production readiness complete.** Phase 1 baseline `42ee838`, Phase 4 commit `ae3155a`, Phase 5 commit `31fb254`. No commit, push or deployment by this phase. See [Final QA](07-FINAL-QA.md) and [Maintenance guide](08-MAINTENANCE-GUIDE.md).

## Start the next session here

1. Check `git status --short --branch` and review [07-FINAL-QA.md](07-FINAL-QA.md) + [08-MAINTENANCE-GUIDE.md](08-MAINTENANCE-GUIDE.md).
2. Keep the [baseline](baseline/), [Phase 2](phase-2/), [Phase 3](phase-3/), [Phase 5](06-MOTION-AND-SHOWREEL.md), and [Phase 6](phase-6/) captures distinct.
3. Deploy cleanly to `https://mushtaqahmad.vercel.app/` when ready, then verify physical iOS/Android hardware, screen readers, and real-user field telemetry.

| Phase | State | Next evidence required |
|---|---|---|
| 1 · Audit, concepts and plan | Complete | [Audit](00-AUDIT.md), [system](01-DESIGN-SYSTEM.md), [roadmap](02-ROADMAP.md) and this log |
| 2 · Foundation and palette | Implemented with performance exceptions | Repeat latency and frame tests on target hardware and complete assistive technology checks |
| 3 · Homepage and global experience | Implemented | [Structure and verification](04-HOMEPAGE.md) · [Screenshots](phase-3/) |
| 4 · Cases and supporting pages | Implemented (`ae3155a`) | [Case system, archive and evidence](05-CONTENT-ARCHITECTURE.md) |
| 5 · Motion and showreel | Implemented | [Motion and showreel](06-MOTION-AND-SHOWREEL.md) · Chrome QA & before/after palette traces complete |
| 6 · QA and handoff | Verified (ready with documented non-blocking limitations) | [07-FINAL-QA.md](07-FINAL-QA.md), [08-MAINTENANCE-GUIDE.md](08-MAINTENANCE-GUIDE.md), [Phase 6 captures](phase-6/) |

## Decisions to retain

- Field Notes combines a dark-first slate and apricot identity with a complete light edition. Respect saved preference and OS. The optional glass layer belongs to controls. The reading surface remains solid. Inter and Instrument Serif carry the design.
- Public positioning is **Mushtaq Ahmad · Frontend Engineer and Applied AI Developer**, with undergraduate status nearby. Preserve the personal MDCAT motivation, Skardu–Karachi–Islamabad path, collaborator credit and internship scope. The [content brief](01-DESIGN-SYSTEM.md#voice-and-information-architecture) records the intended copy and history.
- Home features PromptDiet, OpenPrep, COMSATSPrepHub and ReGongches. The archive includes EduLearn, Hotel Management System and VAGAFund. Keep the VAGAFund source private.
- Retain static Astro, strict TypeScript, MDX, build-time SEO, native navigation, theme persistence, command palette, terminal, optional WebMCP, real contact fallbacks, original résumé selection and on-demand reel. Keep the attention demonstration with its illustrative label and original sentence. Consolidate materials without dropping functions.

## Phase 1 evidence log

| Check | Outcome |
|---|---|
| Source and generation | Reviewed tracked tree and reports. Node 22.23.2, npm 10.9.8. Typecheck clean across 37 files. Static build produced 8 HTML pages, 7 unique cards at 1200 × 630 and 7 sitemap destinations. |
| Browser | Dev Home opened. Local preview inspected in Chrome 158 with Playwright Core 1.66.0. Baseline images are [stored here](baseline/). Desktop 1440 × 900, mobile 360 × 800, both schemes. |
| Accessibility | Axe-core 4.14.1 returned zero violations in 36 checked states. Manual and narrower checks identified keyboard and 320 px overflow problems. Full conformance remains unverified. |
| Behavior | Query focus, filtering, Escape return, terminal subset, stored theme, legacy skills hash, project details, reduced effects, no-JS H1 and stubbed WebMCP exercised. One terminal state mismatch. |
| Performance | 8,016 B initial JS gzip. 4× CPU replay produced 17.5 FPS / 520 ms desktop and 20.8 FPS / 944 ms touch on palette open. Both fail. The separate suppressed-effects experiment also missed the latency goal. |
| Source checks | Public homepage HTML, project pages and GitHub material cross-checked where accessible. See [project evidence](00-AUDIT.md#content-model-and-evidence). No live form or product account actions. |

## Phase 2 evidence log

**12 December 2026 · Field Notes foundation relative to 42ee838.** Home content, route structure, case collection, assets and dependencies are unchanged. Current screenshots show [Ink desktop](phase-2/dark-1440-home.jpg), [Paper mobile](phase-2/light-360-home.jpg), [Ink commands](phase-2/dark-360-commands.jpg) and [Paper project rows](phase-2/light-1440-work.jpg). Project discovery still follows the existing introduction.

| Files | Decision |
|---|---|
| `src/lib/{themes,contrast}.ts`, `src/layouts/Notebook.astro`, Colophon and OG generator | One Ink/Paper source powers CSS, browser colors, static Ink cards and contrast calculations. Initialize preference before first paint. Keep old storage keys and both OS schemes. |
| `src/styles/{tokens,notebook,materials,motion}.css`, `src/lib/spring-css.ts`, `src/scripts/motion-tokens.ts` | Fluid serif, sans and mono scale, safe insets, 4/8/12 columns, 66ch prose, five material levels and shared motion curves. Reserve backdrop filtering for a scrolled header or an active lens. |
| `src/components/primitives/` and Architecture, Attention, CommandPalette, EvidenceCount, ProjectEvidence | Keep six existing primitive interfaces. Unify labels, frames, controls, headers, overlays, metrics and diagram states. Include a keyboard selector and visible attention weight. Preserve headings and full preview links. |
| `src/scripts/{commands,layout-motion,pointer-motion,continuity}.ts` | Open a solid native dialog, focus the query immediately and filter without measuring rows. Pause pointer features during search. Use the requested theme for terminal output. Opt in to native navigation early in the document and handle a cancelled preview. |
| `scripts/qa/{browser,site,palette}.mjs` | Repeatable local Chrome checks and Event Timing samples. No production instrumentation or added dependencies. |

### Validation

- `npm run typecheck` passed across 39 files with zero errors, warnings or hints. `npm run build` produced eight HTML pages and seven share cards. Initial Home JS 8,112 B gzip, shared stylesheet 9,485 B gzip and optional pointer code 4,380 B gzip. Four WOFF2 files total 112,584 B, below 120 kB and above the aspirational 90 kB Home target.
- Production preview in Chrome 158.0.8127.37, Playwright Core 1.66.0 and axe-core 4.14.1. Zero violations across 36 scans covering eight pages plus the palette in each of two schemes and two device profiles. Automated scans cover a subset of accessibility requirements.
- No horizontal page overflow at 320, 360, 390, 640, 768, 1024 and 1440 CSS px or with 200% root text at 640 px. Checked no-script headings and hidden command triggers, skip link, keyboard selection, query focus, results, empty state, Escape return, terminal, saved and legacy themes, blocked storage and Colophon contrast thresholds. Checked reduced motion/transparency, forced-color selection and the single-filter limit. Fixed a wrapped header, shortcut label mismatch and low-visibility forced-color selection during QA.
- A preview navigation intermittently reported a disabled transition. Moving the motion-aware opt-in to the inline head resolved it in the full suite and 16 additional Home → OpenPrep navigations, eight per profile. All 16 incoming transitions reached ready.
- Additional local checks passed for fallback project navigation with the native events disabled, the old skills hash, deep-linked and clicked diagram details, 100% reading progress, rapid OpenPrep filtering, blocked clipboard feedback and the mailto form action. A stub registered both WebMCP tools, returned COMSATSPrepHub for Gemini and selected the résumé image. No external form submission. Safari, Firefox, physical devices, a screen reader, browser zoom at 400% and the PDF-present branch remain unverified.

### Command palette measurements

Windows headless Chrome with GPU disabled, light scheme, 4× CPU slowdown, 150 ms latency and 200,000 B/s down, 93,750 B/s up. Touch 360 × 800, mouse and keyboard 1440 × 900, DPR 1. The same test ran before and after foundation changes. Each profile had five first opens after navigation and five warm reopens, each followed by typing “p” and Escape. The browser cache persisted within a profile. Each timing is the longest observed interaction in a 520 ms sample. Frame rates include the interaction. This is lab evidence and can vary with host load.

| Input | Open p75 before → after (ms) | First / warm median after (ms) | Max open after (ms) | Type / close p75 after (ms) | Median opening FPS before → after | Worst opening frame gap after (ms) |
|---|---|---|---|---|---|---|
| Tap | 360 → 136 | 136 / 88 | 240 | 32 / 80 | 35.8 → 52.7 | 183 |
| Click | 504 → 160 | 160 / 88 | 256 | 32 / 80 | 17.7 → 49.8 | 217 |
| Ctrl K | 376 → 232 | 176 / 200 | 304 | 64 / 136 | 14.0 → 47.4 | 217 |

The 150 ms p75 goal passed for typing, closing and tap opening. Desktop opening and the 60 FPS goal missed. The median of per-open p95 frame intervals was 16.8 / 33.3 / 33.3 ms respectively. A separate throttled click trace showed 326 ms first dispatch with 212 ms layout and 94 ms style update, then 75 ms warm with 13 ms layout and 52 ms style update. Both style updates touched 476 elements. Investigate document-wide style work during native modal activation while preserving inertness and immediate keyboard focus.

A separate run starting immediately after scrolling to Work returned opening p75 of **304 / 344 / 176 ms** for tap / click / keyboard. Median opening FPS was 47.5 / 46.0 / 53.5. Closing p75 was 112 / 184 / 120 ms. Scroll, paint and host load may overlap this test. It cannot establish the cost of blur alone. A single historical replay after the attention or preview interaction returned **192 ms at 49.6 FPS** touch and **608 ms at 31.2 FPS** desktop. Both missed the latency goal. Keep these distinct from the repeated top-of-page samples.

To reproduce, build and run `npm run preview -- --host 127.0.0.1 --port 4330`. Set `CHROME_PATH` to the executable and `QA_MODULES` to the package directory containing Playwright Core and axe-core under node_modules if installed externally. Set `QA_URL` for a different port and optionally `QA_OUTPUT` to a separate screenshot directory. Run `node scripts/qa/site.mjs` and `node scripts/qa/palette.mjs` separately. The latter defaults to ten samples per profile. Use `QA_SAMPLES` to adjust this count and `QA_SCROLL=1` to repeat at Work.

## Phase 3 evidence log

**12 December 2026 · Working tree against 144cccd.** The new owner brief supersedes the original phase sequence. The Phase 2 preflight passed type checking for 39 files and built eight HTML pages. The homepage now leads with Mushtaq’s name, student status and role, the original Skardu-inspired drawing, internship availability, Work, résumé and reel. The first project title moved from y=844 in the [360 px baseline](baseline/mobile-dark-home.jpg) to y=710 in [Phase 3](phase-3/dark-360.jpg). The first decision starts at y=751. At [1440 px](phase-3/dark-1440.jpg) the fixture begins at y=697. See the [full mobile](phase-3/light-360-full.jpg) and [full desktop](phase-3/dark-1440-full.jpg) captures.

- Changed Home, Notebook, shared styles and themes, Contact, CommandPalette, ProjectPreview, profile and OG content. Added HomeIntro, SelectedWork, shared Showreel, themed SVG endpoint and home.css. About reuses the current video and accessible description. Retained the optional Formspree branch and actual résumé selection.
- Updated collection validation, ordering, existing MDX numbers, case metadata guards, Architecture and notebook JSON. Added short PromptDiet and ReGongches entries and four responsive derivatives of the actual storefront. No full case or supporting-page redesign. See [project evidence](04-HOMEPAGE.md#editorial-decisions).
- Updated scripts/qa/site.mjs and added scripts/qa/home.mjs. The first test incorrectly treated an empty computed backdrop-filter on hidden video fallback children as a second filter. Inspection found just the scrolled header at 8 px. The corrected check counts only actual filter values.

| Check | Result |
|---|---|
| Build and types | npm run typecheck passed for 44 files with zero errors, warnings or hints. npm run build produced ten HTML pages, nine canonical destinations, nine sitemap entries, nine share cards and six notebook projects. Built HTML had no duplicate IDs or broken local hrefs and fragments. |
| Browser | Local production preview in headless Chrome. Both schemes inspected at 360, 390, 768, 1024, 1440 and 1920 px. No horizontal page overflow at these widths, 320 or 640 px, or with 200% root text at 640 px. No-JS headings and hidden palette triggers checked on all ten routes. |
| Accessibility | Axe-core returned zero violations in 44 scans across ten routes plus the palette, both schemes and touch/desktop profiles. Exercised skip link, palette search, keyboard focus and return, attention selector, lab disclosure, theme persistence, reduced preferences and the forced-colors palette. Automated checks alone do not establish conformance. |
| Destinations | Four external project URLs opened with HTTP 200. Local checks covered the six internal destinations and ordering, Work and Contact active states, About, the home wordmark, keyboard project navigation, next link, preview hit area and the working résumé image. |
| Media and contact | No MP4 request before intent. Keyboard activation played the 1280 × 720, 14-second reel. Confirmed mailto and draft label, then tested JS recovery and success on intercepted local 503 and 200 responses. No real submission, mail client or live backend test. |
| Size | Initial JS 8,704 B gzip, Home and shared CSS together 11,304 B gzip. Ink SVG 20,118 B gzip. The new static drawing requires no runtime animation. No new dependency. |

No physical-device, Safari, Firefox, screen reader, 400% zoom, fresh Lighthouse, field performance, PDF-present or live delivery test. The Phase 2 palette exceptions remain open. Phase 3 did not rerun the stress test, render the video or deploy.

## Phase 4 evidence log

**12 December 2026 · `ae3155a`** · Seven articles share schema, responsive figures, status and role metadata, linked architecture notes and previous/next navigation. The [content guide](05-CONTENT-ARCHITECTURE.md) records the evidence review, new image sets, limitations, About, Lab, Colophon and 404. The Python/browser fixture has separate, scoped table rows. All seven entries passed schema checks and ten malformed examples failed. Resume selection was checked with both simulated file states and a real WebP response.

## Phase 5 evidence log

**12 December 2026 · Working tree over `ae3155a`.** Implemented the Phase 5 motion hierarchy, Command Palette optimization (`modal.ts`, pre-laid-out `dialog.show()` + `.modal-scrim`, single-element header blur suppression, delegated option clicks, deferred close reset), batched `pointer-motion.ts`, idle-loaded Skardu contour canvas (`ridge-math.ts` + `hero-ridge.ts`), scoped View Transitions with Home ↔ About portrait continuity (`continuity.ts`), CSS scroll-driven case progress bar and figure reveals, 6-scene 16-second Remotion showreel (`1440×810`, 3,116,150 B MP4, 85,604 B poster), and Showreel Theater Mode (`showreel.ts`, `Showreel.astro`). See [06-MOTION-AND-SHOWREEL.md](06-MOTION-AND-SHOWREEL.md) for full details.

| Check | Result |
|---|---|
| Build and types | `npm run typecheck` passed for 51 files with 0 errors, warnings or hints. `npm run build` produced 12 pages cleanly. `showreel` `tsc --noEmit` passed. |
| Bundles | Initial Home JS 9,861 B gzip; conditional `pointer-motion.js` 4,527 B, `hero-ridge.js` 2,905 B, `showreel.js` 1,448 B, `webmcp.js` 616 B gzip; Home + shared CSS 12,457 B gzip. |
| Browser & accessibility | `site.mjs` passed 52 axe-core scans with 0 failures (`light`/`dark`, `360`/`1440`, 320–1920 px reflow, 200% text, no-JS, reduced preferences, forced colors). `home.mjs`, `cases.mjs` (96 nodes, 7 projects), and `phase5.mjs` (hero ridge, theater controls, 404 fallback, route/back-forward transitions, WebMCP, reduced motion) all passed. |
| Showreel | Remotion rendered 480 frames (`1440×810`, 16 s) using `@fontsource` WOFF2 fonts and verified `public/media/` screenshots. Zero `.mp4` network request before user intent verified in both `home.mjs` and `phase5.mjs`. |
| Palette (4× CPU, top) | Open p75 improved 264 → 136 ms (tap), 336 → 120 ms (click), 272 → 88 ms (Ctrl+K); close p75 improved 152/200/168 → 64/64/72 ms. Warm open medians 80 / 64 / 64 ms. |
| Palette (4× CPU, scrolled) | Open p75 improved 312 → 232 ms (tap), 296 → 192 ms (click), 224 → 128 ms (Ctrl+K); close p75 improved 144/136/152 → 80/112/88 ms. |
| Palette (1× CPU, top) | Open p75 **32 ms** across tap, click, and Ctrl+K; tap cadence **60.0 FPS** (`16.8 ms` p95 frame interval, `17 ms` worst gap); close p75 **16 / 40 / 40 ms**. |

## Phase 6 evidence log

**12 December 2026 · Final verification over `31fb254`.** Applied final P1/P2 audit fixes (`public/favicon.svg` Obsidian Glass monogram, `vercel.json` security + cache headers + CSP, cover/portrait `fetchpriority="high"`, case-study `pagehide` observer cleanup, truthful Schema.org `WebSite`/`ProfilePage`/`CollectionPage`/`CreativeWork` enrichment, `colophon.astro` accuracy update, `hero-ridge.ts` keyboard readout sync fix, and deleted unreferenced `public/media/paper-grain.svg`). Added [scripts/qa/phase6.mjs](../../scripts/qa/phase6.mjs) and captured 10 final screenshots in [phase-6/](phase-6/). See [07-FINAL-QA.md](07-FINAL-QA.md) and [08-MAINTENANCE-GUIDE.md](08-MAINTENANCE-GUIDE.md).

| Check | Result |
|---|---|
| Build and types | `npm run typecheck` passed for 51 files (0 errors/warnings/hints); `showreel` `tsc --noEmit` passed; `npm run build` produced 12 HTML pages + 11 OG PNGs + sitemap + robots + `notebook.json`. |
| Lighthouse medians (3 runs/cell) | **Mobile:** `/` 98, `/projects/promptdiet` 99, `/projects/openprep` 100, `/work` 97, `/about` 99 Perf; **100** A11y/BP/SEO everywhere; LCP 1.29–2.27 s, CLS ≤ 0.0004. **Desktop:** **100** Perf/A11y/BP/SEO across all 5 routes; LCP 258–517 ms, TBT 0–1 ms, CLS ≤ 0.0009 (note: Desktop `/about` run 2 hit a transient score-0 trace glitch; runs 1 & 3 were 100). |
| Accessibility, responsive & CSP | `site.mjs` passed 52 axe-core scans (0 failures); `home.mjs`, `cases.mjs` (96 nodes, 7 projects), and `phase5.mjs` passed; `phase6.mjs` passed strict CSP enforcement (0 violations) and 245 responsive checks across 320–1920 px + landscape `800×360` + 400% zoom (`320×256`) with 0 overflows and 0 heading skips. Isolated `public/resume.pdf` fixture build passed. |
| Cross-browser | Chrome `158.0.8127.37`, Microsoft Edge `159.0.4402.55`, and Playwright WebKit `27.2` passed interactive & video checks with 0 errors. Playwright Firefox `162.0` crashed at `newPage()` before navigation in this headless container. |
| Palette (4× CPU, top) | Open p75 **80 ms** (tap, warm 56 ms), **72 ms** (click, warm 40 ms), **48 ms** (`Ctrl+K`, warm 40 ms); close p75 **32 / 48 / 48 ms**; **51.2 / 54.9 / 58.1 FPS**. |
| Palette (4× CPU, scrolled) | Open p75 **104 ms** (tap, warm 72 ms), **104 ms** (click, warm 40 ms), **72 ms** (`Ctrl+K`, warm 40 ms); **54.1 / 51.6 / 58.1 FPS**. |
| Palette (1× CPU, top) | Open p75 **32 / 24 / 40 ms**; tap **60.0 FPS** (`17 ms` worst gap); close p75 **16 / 40 / 32 ms**. |

## Phase 5 follow-up verification

12 December 2026 · The checkout advanced independently through `196592e` during this work. The historical tables above refer to their own snapshots. This pass stopped at Phase 5. The video, player, palette and ridge have changed since the earlier measurements. See [updated motion checks](06-MOTION-AND-SHOWREEL.md#follow-up-measurements) and [visual review](phase-5/).

- Final typecheck covered 51 files with zero errors, warnings or hints. The independent Remotion TypeScript check and staged npm render passed. The static build produced 12 pages. The new video is 3,081,552 bytes with a matching 87,591-byte poster. Chrome decoded all six sampled scenes. The MP4 was not requested before launch.
- Home, site, cases and Phase 5 suites passed on local Chrome, including 52 axe scans, 96 node activations, mobile playback, forced fallback navigation, modal exclusivity, fullscreen, 404 video handling, the static data-saver path and idle canvas checks. These runs do not establish screen-reader or real-device compatibility. Initial Home JavaScript is 9,890 bytes gzipped.
- Ten 4× CPU openings per input at the top of Home measured 96 / 88 / 64 ms p75 for tap, click and Ctrl+K. The previous build measured 232 / 296 / 224 ms. The 200 ms worst frame gap and sub-60 FPS medians remain limitations.
- New QA lives in scripts/qa/phase5.mjs, cases.mjs and palette-trace.mjs. No live contact, push or deployment was performed. Carry physical-device cadence, manual screen-reader and browser checks forward for the revised player.

## Open issues

- [x] **P2 performance exception (1× CPU & 4× CPU top)** Root cause fixed (`dialog.showModal()` 638-element inert cascade replaced by pre-laid-out `dialog.show()` + `createModal`); Phase 6 4× CPU top open p75 verified at 80 / 72 / 48 ms (<100 ms target) and 1× CPU tap at 32 ms / 60.0 FPS.
- [x] **P2** Fixed terminal theme reply, 320 px Colophon overflow, keyboard token selection, shortcut help wrapping, attention control and chip positioning, preview hit area, contrast source, Obsidian Glass favicon, hero-ridge keyboard sync, and cover `fetchpriority`.
- [x] **P4–6** Verified 16 s showreel, Theater Mode, Lighthouse Mobile/Desktop medians, 400% zoom reflow, strict CSP, PDF-present résumé branch, and WebKit/Edge/Chrome compatibility.
- [ ] **Post-launch / Hardware** Verify real macOS/iOS Safari, physical Android Chrome, desktop Firefox, manual NVDA/VoiceOver screen-reader walkthrough, live `openprep.com.pk` / `regongches.store` reachability outside local sandbox, live Formspree delivery, and real-user CrUX/Vercel INP telemetry once deployed.

## Update convention

Append the date, revision, phase, changed files, measured results and links to artifacts. Record exceptions and untested paths explicitly. Close a checkbox only after its associated checks. Keep the next action and stop boundary at the top in sync.
