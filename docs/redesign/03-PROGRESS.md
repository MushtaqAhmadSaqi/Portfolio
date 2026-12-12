# 03 · Redesign progress

**12 December 2026 · Phase 3 implemented locally.** Phase 1 baseline 42ee838. Phase 2 files were present at the start and Git showed them tracked under 144cccd before the Phase 3 edits. No commit, push or deployment by this phase. See the [homepage guide](04-HOMEPAGE.md).

## Start the next session here

1. Check `git status --short --branch` and `git log -1 --oneline`. Respect any new user changes. Baseline evidence describes the revision above.
2. Read the [system](01-DESIGN-SYSTEM.md), [roadmap](02-ROADMAP.md) and Phase 2 results below. Keep the [baseline](baseline/) separate from [Phase 2 captures](phase-2/).
3. Stop after Phase 3. When Phase 4 is requested, expand the short notes and supporting pages using confirmed evidence. Leave new motion and palette performance work for Phase 5.

| Phase | State | Next evidence required |
|---|---|---|
| 1 · Audit, concepts and plan | Complete | [Audit](00-AUDIT.md), [system](01-DESIGN-SYSTEM.md), [roadmap](02-ROADMAP.md) and this log |
| 2 · Foundation and palette | Implemented with performance exceptions | Repeat latency and frame tests on target hardware and complete assistive technology checks |
| 3 · Homepage and global experience | Implemented | [Structure and verification](04-HOMEPAGE.md) · [Screenshots](phase-3/) |
| 4 · Cases and supporting pages | Pending | Dates, responsibilities, fixture and media provenance, detailed case decisions, About |
| 5 · Motion and showreel | Pending | Palette traces, selective effects, reel content and player checks |
| 6 · QA and handoff | Pending | Final comparison with explicit passes, misses and unavailable checks |

## Decisions to retain

- Field Notes combines a dark-first slate and apricot identity with a complete light edition. Respect saved preference and OS. The optional glass layer belongs to controls. The reading surface remains solid. Inter and Instrument Serif carry the design.
- Public positioning is **Mushtaq Ahmad · Frontend Engineer and Applied AI Developer**, with undergraduate status nearby. Preserve the personal MDCAT motivation, Skardu–Karachi–Islamabad path, collaborator credit and internship scope. The [content brief](01-DESIGN-SYSTEM.md#voice-and-information-architecture) records the intended copy and history.
- Home features PromptDiet, OpenPrep, COMSATSPrepHub and ReGongches. EduLearn and Hotel are linked as secondary projects. Leave the ledger out until its name, scope and destination are confirmed.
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

## Open issues

- [ ] **P2 performance exception** Reduce opening cost at the top and after scrolling and frame gaps. Repeat with rapid multi-character input, physical touch and normal GPU rendering. No new Lighthouse or field measurements.
- [x] **P2** Fixed terminal theme reply, 320 px Colophon overflow, keyboard token selection, shortcut help wrapping, attention control and chip positioning, preview hit area and contrast source.
- [ ] **P4** Confirm missing project roles/dates, ledger name and link, NAT flow, CSP/GA4 details and any benchmark methods. Obtain approved artifacts or publish text-only evidence. Reconcile OpenPrep counts without adding rounded track totals.
- [ ] **P4–5** Preserve hashes and native behavior as content moves. Verify Lab and skill states, new image readability and actual reel vs source before any re-render.
- [ ] **P6** Measure fresh Lighthouse, actual devices, browser engines, assistive tech and zoom. Recheck mocked forms, PDF-present build and WebMCP availability separately. Record field data only if available.

## Update convention

Append the date, revision, phase, changed files, measured results and links to artifacts. Record exceptions and untested paths explicitly. Close a checkbox only after its associated checks. Keep the next action and stop boundary at the top in sync.
