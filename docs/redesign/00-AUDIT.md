# 00 · Portfolio audit

12 December 2026 · Phase 1 of 6 · Mushtaq Ahmad · `main` at `42ee838`

[Design system](01-DESIGN-SYSTEM.md) · [Roadmap](02-ROADMAP.md) · [Progress](03-PROGRESS.md)

**Keep the static site and change what gets attention.** The current portfolio explains learning tools well. It makes a recruiter work to find the applied AI, frontend and visual design range. Two flagship projects are absent, the attention demo takes up much of the first mobile screen, and opening the optional command palette is slow even with a small script payload.

The audit covers the 79 tracked files, installed root packages, generated site, local browser behavior, earlier reports and selected public sources. Git initially showed a clean `main...origin/main` against the local tracking ref. No fetch or deployment. All specifically requested source paths exist. The redesign folder is new. Measurements below apply to this checkout unless labeled historical. The owner brief governs identity. Repository descriptions document claims, public pages corroborate some details, and neither substitutes for running the underlying projects.

## What to address first

| Priority | Evidence | Consequence and next step |
|---|---|---|
| High | A 4× CPU palette tap took 944 ms on simulated mobile. Desktop took 520 ms. | Keep ordinary links primary. Profile synchronous modal work before spending more on frost. |
| High | Home features three education projects. No PromptDiet, ReGongches, ledger or Graphics Co-Head entry. | Surface the intended role and four flagships. Keep student status and credited contributions visible. |
| High | On mobile the first project title starts at y=844 and its image at y=1161. | Give the first project a place on the initial 800 px screen. Relocate the illustrative demo with its explanation. |
| High | Interactive SVG labels have click handlers without keyboard equivalents. Colophon is 345 px wide at a 320 px viewport. | Provide equivalent HTML controls. Fix table reflow and test zoom. |
| Medium | The six primitives expose real cascade conflicts and inconsistent cues. | Separate surface styling from layout, state and semantics. Keep each working behavior through migration. |
| Medium | Display numbers, proof strings, theme values, OG copy and content order have multiple owners. | Add build checks and shared data contracts before expanding the collection. |

## What the site looks like today

These are local production captures, with animations settled or disabled for stills. The viewport is 1440 × 900 or 360 × 800 CSS pixels. Case and About captures use the full document. Focus on the command trigger in scrolled views follows Escape.

| View | Desktop | Mobile |
|---|---|---|
| Home | [Ink](baseline/desktop-dark-home.jpg) · [Paper](baseline/desktop-light-home.jpg) | [Ink](baseline/mobile-dark-home.jpg) · [Paper](baseline/mobile-light-home.jpg) |
| Work | [Ink](baseline/desktop-dark-work.jpg) | [Ink](baseline/mobile-dark-work.jpg) |
| Palette | [Ink](baseline/desktop-dark-palette.jpg) | [Paper](baseline/mobile-light-palette.jpg) |
| OpenPrep | [Paper](baseline/desktop-light-openprep.jpg) | [Ink](baseline/mobile-dark-openprep.jpg) |
| Supporting content | [Lab in Paper](baseline/desktop-light-lab.jpg) · [About in Ink](baseline/desktop-dark-about.jpg) | See mobile tests below |

**First impression and type.** The warm paper, thin rules, serif italic “learn” and diagram tied to the sentence are recognizably personal. Ink has a clear hierarchy too. The large 112 px desktop headline says more about a topic than the person. The role line and availability sit in small mono type on opposite sides. The display face works for a short statement but loses clarity on long technical names. A 228 px tall desktop headline leaves only part of the first preview in view. The name disappears from the header on mobile, and the eyebrow competes with the introduction.

**Composition and wayfinding.** Work, About and Contact are direct and persistent. The résumé is buried in Contact or commands. The mobile hero stacks two actions, a graph with a star-like switch and a numeric caption, availability and location before the work index. The homepage is 6,949 px tall on mobile versus 4,752 on desktop. The mobile work row reserves 44 px on the left for numbering and gap, leaving 284 px for the preview. On desktop the active preview is large but the OpenPrep capture shows track choice rather than the recovery decision. The cropped product UI is hard to read at phone scale.

**Storytelling.** About has the strongest first-person material. On the phone OpenPrep puts a tall two-column metadata block and five outlined stack tags ahead of the screenshot, then contents before the MDCAT story. The prose, ownership, trade-offs, anchor navigation and disclosures are worth preserving. Across projects, repeated problem-to-results sections and mandatory four-node diagrams can make different work feel interchangeable. The identical Lab tiles, switches on noninteractive surfaces and glossy action next to hard offset tags are the strongest template-like cues. This is a critique of the result, with no inference about how it was authored.

**Interaction.** A macOS shortcut is printed even on Windows and touch. The mobile palette separates “Close” from its Esc key on a new line. Keyboard focus is conspicuous and search is usable. The primary project title is a real link, but hit-testing the first preview center at 1024 px returned an image without an anchor ancestor. The image sits above the stretched link. Verify pointer activation directly during migration. Do not put another action under that link.

## Architecture and preservation map

All paths below are relative to the repository root. “Preserve” covers public behavior during future restyling.

| Area | Current implementation | Disposition |
|---|---|---|
| Toolchain | `package.json` v3.0.0, ESM, Node ≥22.12.0, npm lock. Observed Node 22.23.2, npm 10.9.8. Scripts for dev, build, preview, typecheck and separate showreel render. No committed browser suite. | **Preserve** Astro, TS, MDX and lock. **Refactor** QA into reproducible scripts. |
| Installed dependencies | Astro 6.4.8, @astrojs/mdx 5.0.6, motion-dom 15.0.1, @vercel/analytics 2.0.1, Satori 0.18.4, Sharp 0.34.5. Fontsource variable Inter, Instrument Serif and JetBrains Mono all 5.3.0. Dev packages @astrojs/check 0.9.12, TypeScript 5.9.3, @types/node 22.20.7. | **Preserve** the lightweight runtime. Keep React/Remotion separate. |
| Build and hosting | `astro.config.mjs` uses static file output, MDX, no trailing slash, toolbar off, site https://mushtaqahmad.vercel.app. `vercel.json` uses Astro, `dist`, clean URLs, no trailing slash. `tsconfig.json` extends Astro strict with unchecked indexed access and unused checks, includes generated types and src, excludes dist and showreel. | **Preserve** direct loads and real 404s. Root typecheck does not validate the reel. |
| Shell | `src/layouts/Notebook.astro` loads tokens → notebook → materials → motion, local font preloads, inline sampled springs, early theme bootstrap, SVG filters, skip link, sticky nav, slot, footer, toast and native palette. Analytics only when `PUBLIC_ENABLE_ANALYTICS=true`. | **Refactor** theme and CSS ownership. **Redesign** navigation density while keeping landmarks, controls and links. |
| Home | `src/pages/index.astro` uses `home` + sorted `no` from collection, `src/data/profile.ts` for approach, lab and timeline. Sections `#top`, `#work`, `#approach`, `#lab-log`, `#experience`, `#contact`. Hard-coded year/count, role, heading and OpenPrep metric. | **Redesign** hierarchy. Derive project count and order. Preserve all IDs and in-page links. |
| Supporting pages | `about.astro` has biography, `#toolbox`, portrait and on-demand reel. `colophon.astro` explains design, parses raw CSS and computes ratios. `404.astro` includes work and home links and suppresses indexing. | **Preserve** routes, content and media. **Refactor** tables and contrast inputs. **Redesign** static badges and empty states. |
| Cases | `src/pages/projects/[slug].astro` generates four pages by collection ID with cyclic next link, optional preview/demo, fallback proof, H2 contents, current section and reading progress via observers + animation frames. | **Preserve** existing slugs, headings and anchors. **Refactor** hard-coded `1,001` fallback. Check next links after reordering. |
| Evidence | `Architecture.astro` maps four x positions to SVG paths and HTML links/disclosures, opens hash targets. `ProjectEvidence.astro` gates optional metrics, methods and schema link. `EvidenceCount.astro` splits a literal string and reserves static accessible digits. | **Preserve** accessible content and optional evidence. **Refactor** number source, make diagrams optional for projects where four nodes mislead. |
| Media and effects | `ProjectPreview.astro` uses shared slug and eager case or lazy home picture. `Attention.astro` hard-codes headline tokens and illustrative weights with highlight switch and click handlers. | **Preserve** responsive sources and demo. **Redesign** placement and keyboard input together. Keep the original sentence with the figure if the hero changes. |
| Contact | `Contact.astro` validates a public alphanumeric Formspree ID, otherwise native mailto and JS draft. POST has loading, success, error and draft recovery. `MorphIcon.astro` supplies copy/tick feedback, `commands.ts` the clipboard and live fallback. | **Preserve** both modes, labels, limits, fallback and status. No live submission attempted. |
| Résumé | `src/data/profile.ts` uses build-time `existsSync('public/resume.pdf')` else `/resume.webp`. Only WebP exists, 1600 × 2263, 399,378 bytes. Contact, palette and notebook JSON share this result. | **Preserve** filename, file, label, PDF preference, rebuild requirement and image fallback. Text-accessible PDF remains optional. |
| SEO | Layout emits canonical, OG, Twitter and escaped JSON-LD Person plus CreativeWork on projects. `src/pages/og/[card].png.ts` uses Satori, two local WOFF faces and Sharp. `robots.txt.ts` allows crawling and names the sitemap. `sitemap.xml.ts` includes three fixed routes and every case. | **Preserve** URL policy. **Consolidate** hand-coded home/about/colophon card copy, colors, browser chrome and `public/favicon.svg` with identity. Keep 404 out of sitemap. |
| Machine access | `notebook.json.ts` exports profile and sorted title/domain/outcome/stack/absolute URLs. `src/scripts/webmcp.ts` lazy-loads if modelContext exists, caches a fetch and clears rejected promises. Read-only `list_notebook_projects` filters title/domain/stack, `get_notebook_profile` returns public details. | **Preserve** API names, JSON shape, read-only scope and absent-API path. Avoid adding private fields to the spread profile. |

### Content model and evidence

`src/content.config.ts` globs `*.mdx` in `src/content/projects/`. Required fields include title, two-digit no, domain, year, term, outcome, role, nonempty stack, links, home, proof and diagram. Team, preview name/alt, demo, promptSchema and four evidence objects are optional. Evidence uses label/value/optional method. The current four entries supply none of `p95`, `monthlyActiveUsers`, `quotaWindow` or `indexBenchmark`. Keep them absent until measured. Node IDs must be unique and edge endpoints defined. The refinement does not prohibit self-links. No collection-wide duplicate-number or media existence check. The diagram component assumes exactly four nodes, so relaxing this schema alone would break layout.

| Project | What is supported | Open questions for publication |
|---|---|---|
| PromptDiet | Absent locally. [Public repository](https://github.com/MushtaqAhmadSaqi/PromptDiet) describes log and schema compression, prompt restructuring, benchmark fixtures and prefix auditing, Python/FastAPI, SQLite, Supabase and a Remotion folder. [Frontend manifest](https://github.com/MushtaqAhmadSaqi/PromptDiet/blob/main/frontend/package.json) lists React, Vite, Tailwind and Three.js. | Obtain a real capture or use a text-led technical example. Never convert README fixture claims into production speed, cost or cache hit rates. Confirm role and dates. |
| OpenPrep | `openprep.mdx`, 01, featured. Owner and MDX support 12,100+ MCQs, timed mocks, device-first recovery, React, Tailwind, Supabase and Vercel, co-founded with Mehdi Ali Qoli. [Public site](https://openprep.com.pk/) corroborates free IBA Karachi and MDCAT practice and mocks. | Public track figures are rounded and differ from the aggregate wording. Retain the owner’s conservative figure with provenance, avoid summing categories. Local recovery does not establish a fully offline app. |
| COMSATSPrepHub | `comsatsprephub.mdx`, 02, featured. [Public metadata](https://comsatsprephub.vercel.app/) supports papers, grade calculators and AI practice. MDX describes Gemini validation, retries, Supabase Auth and per-user quotas. | NAT aggregate is supplied by the owner. Confirm the specific flow before illustrating. No verified quota size, reliability delta or schema URL. |
| ReGongches | Absent locally. [Storefront](https://regongches.store/) supports regional craft commerce. Public HTML references a named WordPress theme and WooCommerce assets. Owner describes custom HTML/CSS/JS, CSP, SEO and GA4. | No CSP header observed on the sampled homepage response. Verify policy delivery, analytics configuration and personal scope before making implementation claims. No conversion claims. |
| EduLearn | `edulearn.mdx`, 03, currently featured. YouTube IFrame, timestamp seeking, Pomodoro and local state. [Public repository listing](https://github.com/MushtaqAhmadSaqi?tab=repositories) includes EduLearn and both hotel repositories. | Keep source link distinct from a working demo. Video streaming still needs connectivity. |
| Vagacoin / Vagafund | Owner only. React/Supabase PWA ledger, transfers, splits, escrow features, statements and demo mode. No local case, asset or confirmed URL. | Verify name, scope, demo and attribution. Keep it a secondary entry. Avoid implying real custody of funds. |
| Hotel Management System | `hotel-management-system.mdx`, 04, accessible from Lab, palette and next navigation. Swing and Node/Express/MongoDB versions. MDX identifies 1,001 synthetic fixtures. | Preserve both source links and text fallback. Seed data is not usage. No before/after performance claim. |

The [deployed homepage](https://mushtaqahmad.vercel.app/) returned HTTP 200 with matching title, description, command trigger and material markup. This was a public HTML spot check. Local screenshots and timing results establish no deployment parity. The GitHub API was rate-limited and direct source coverage varied. No project backend, private dashboard, tracking or user journey was independently certified.

## Materials, motion and command behavior

`src/styles/tokens.css` has 2–160 px spacing, 1200 px shell, 68ch prose, 44 px targets, multiple material radii, seven spring curves, Paper (#F4F1EA, #A83121) and Ink (#0F0F0D, #FF765F). Dark mappings repeat for system and explicit Ink. Boot reads `notebook-theme` then legacy `mushtaq_portfolio_theme_v2` and `mushtaq_portfolio_theme`. CSS defaults to Paper with system dark support. `commands.ts` also hard-codes theme-color values. Colophon splits raw CSS on literal selectors, assumes simple hex/percentage declarations and silently defaults to black or 100%. A token rename could quietly publish false ratios.

`notebook.css` mixes base, grid, page and control styles with 64/48/33/22 rem thresholds and header container queries. The hero shifts 8+4 → 7+5 → stacked. Tables lack reliable narrow containment. `materials.css` follows layout and sets some positioning again. `motion.css` comes last. The conflict is visual and structural, with no evidence of an import or compilation collision.

| Primitive in `src/components/primitives/` | Observed overlap | Disposition |
|---|---|---|
| BrutalTag | Number stamps, stack tags and two-column Lab cards share black outlines and hard shadows. Hover/press movement suggests the whole article is clickable even on notes with no link. | **Consolidate** into plain metadata, ordered items and ruled notes. Keep links and list semantics. |
| ClayCard | About skill medallions, 404 and palette empty state share large radii and soft shadows. Hover squash appears on static elements. | **Consolidate** into static illustration and status styling. Preserve `hidden`, live role and semantic element. |
| NeuControl | Switch, trigger and keyboard hints share raised edges. Later `.mat-neu-switch` sets relative position over `.attention-toggle` absolute. Computed relative confirmed. | **Refactor** real buttons separately from `kbd` hints. Keep state and shortcuts. |
| GlassSurface | Sticky header, dialog, chip and toast share tint and positioning. Later `.mat-glass` relative can override `.preview-chip` absolute, leaving space even when transparent. | **Refactor** positioning into owners. Retain native dialog and status. Confirm chip layout in isolation. |
| LiquidGlass | Hero link and optical lens couple magnetic movement, SVG displacement and backdrop filters. The filter definitions ship on every page. | **Redesign** action styling. **Investigate** lens cost and scope its assets to the demo. |
| SpotlightCard | Home figure drift and edge light sit alongside a glass chip that duplicates domain/year. | **Consolidate** with ProjectPreview. Keep preview identity and test its actual hit area. |

`Magnetic` and `Reveal` are behavior wrappers. Preserve their contents, native actions and no-JS final states. `src/lib/spring-css.ts` samples motion-dom from `motion-tokens.ts` at build time. Matching spring names are also hard-coded in CSS. `notebook-motion.ts` observes header, reveals, counts and photo fallback, then lazy-loads `pointer-motion.ts` for qualifying movement. That module tracks multiple magnetic/spotlight targets, preview tilt, lens, captions and bounds. `continuity.ts` coordinates circular theme transitions, native page swaps and a sessionStorage FLIP fallback expiring after 2.5 s. `layout-motion.ts` measures before/after option and disclosure positions. Keep preference checks, tab visibility handling, plain anchors and native disclosures.

**Remove only if demonstrably redundant.** Consecutive `.skills` rules repeat display and gap. `.mat-flat-raised` appears only in styles. Confirm rendered consumers, computed equivalence and preference overrides before cleanup. Resolve duplicate spring ownership by comparing actual curves. No primitive or feature is approved for blanket deletion.

`CommandPalette.astro` builds six navigation options, all cases and copy/theme/résumé/terminal. `commands.ts` indexes text, href and action, wraps arrows, manages active descendant, Tab, Escape, same-page focus and restoration. It maps old about, toolbox, skills, process and matching project hashes. The terminal accepts whoami, ls, cat, contact, theme, clear and help, with bounded input and text-only output. On a fine pointer, “theme” printed Paper while storage and the page settled on Ink. The reply reads current state before the transition callback. Use committed state or the requested next value.

## Baselines and reproducibility

**Fresh build.** `npm run typecheck` checked 37 files with zero errors, warnings or hints. `npm run build` produced eight HTML pages. Generated HTML inspection found zero duplicate IDs or unresolved local anchor hrefs, seven canonical destinations, four notebook projects, seven sitemap entries and seven distinct 1200 × 630 OG PNGs. The 404 omits canonical and uses the home card. No deploy.

| Home asset | Current bytes | Method |
|---|---:|---|
| HTML | 33,521 raw / 9,085 gzip | Built index, includes inline scripts |
| Shared CSS | 60,304 raw / 11,983 gzip | Emitted stylesheet |
| Initial JS | 8,016 gzip | 1,272 inline + 2,538 commands + 2,906 shared + 1,300 layout, independently gzipped |
| Conditional JS | 4,382 pointer / 616 WebMCP gzip | Outside initial estimate |
| Fonts | 112,584 raw | Four Latin WOFF2 files. Home preloads all four, other pages omit italic preload. |

Do not sum inline JS twice when estimating transfers. These are file sizes, not a network waterfall. Three project screenshot sets use 1080 × 680 and 540 × 340 paired AVIF/WebP. Small AVIFs total 20,610 bytes. Portrait is 800 × 800 in both formats. Also tracked are SVG grain and favicon. Hotel uses proof text. No additional flagship screenshots exist here.

**Reel.** `showreel/package.json` declares Remotion and CLI ^4.0.280, React/DOM ^19, TS ^5.8.2 and React types, with no tracked subproject lock. `src/index.ts` registers Root → DeveloperShowreel. `theme.ts` specifies 1920 × 1080 at 30 fps for 420 frames with a separate dark grid, orange/green accents and Space Grotesk/JetBrains stacks. `ShowreelComposition.tsx` sequences name, terminal list, OpenPrep, systems/internships and contact at frames 0/84/168/258/342. The checked-in MP4 is 1,018,550 bytes, **1280 × 720, 14 s** by browser metadata. Poster is 81,884 bytes at 1280 × 720. About has controls, preload none and text description. Source and checked-in dimensions differ. Compare actual footage and description before any refresh. Render script overwrites both files, including poster at frame 24. It was not run.

### Palette stress test

Historical [motion report](../../MOTION-MATERIALS.md) and ignored `.astro/phase45-timings.log` agree. The ignored `.astro/motion-perf.mjs` survived locally. A temporary copy changed the QA import path and local origin only. The script is not guaranteed in another checkout.

| Scenario | Historical FPS / p95 frame ms | Fresh FPS / p95 frame ms | Fresh Event Timing duration |
|---|---:|---:|---:|
| Touch highlight | 35.0 / 33.4 | 23.7 / 149.9 | 216 ms |
| Touch palette | 37.1 / 16.8 | 20.8 / 33.4 | 944 ms |
| Fine preview tracking | 46.1 / 33.4 | 25.1 / 66.6 | No click in this sample |
| Fine palette | 22.0 / 50.1 | 17.5 / 83.3 | 520 ms |

The earlier opening samples were 520 ms touch and 560 ms desktop. **The failure reproduces.** The 60 FPS and 150 ms goals both fail. These are single local interaction windows, not production INP or proof of a regression. Touch click delay/processing measured 59/740 ms and desktop 80/282 ms. Escape keydown durations were 416/272 ms. A long isolated gap can depress mean cadence without dominating p95.

1. Build and serve Astro preview on loopback. Use isolated Playwright Core 1.66.0 and Chrome 158.0.8127.37 headless with `--disable-gpu`. Separate light contexts, touch mobile 360 × 800 then fine desktop 1440 × 900. Set CDP CPU 4×, latency 150 ms, down/up 200,000/93,750 B/s. Start Event Timing before navigation with 16 ms threshold, keep nonzero interaction IDs.
2. Wait for fonts + 550 ms. Mobile taps attention and waits 520 ms. Desktop moves pointer, waits 350 ms, scrolls first row into view, tracks across it in 12 then 22 steps, waits 500 ms and scrolls to top.
3. Start rAF samples immediately before Playwright tap/click on `[data-command-open]`, stop 520 ms after action returns. Compute frames per elapsed second and sorted interval at floor((n−1)×0.95). Include automation wait. Filter “prep”, wait 300 ms, Escape, wait 250 ms, toggle theme and wait 520 ms. Report each target separately.

**Diagnostic only.** In a separate desktop 4× run at the top of Home without prior preview interaction, wrap native `showModal()` with a timer. Alternate stock and test-page-only CSS suppressing animation, transition, backdrop-filter and box-shadow. Three stock click durations were 272/208/240 ms and three suppressed were 160/288/200 ms. Median native call 111 vs 123 ms. Stock native calls consumed 106/108, 111/112 and 135/137 ms of click processing. This includes browser style, layout and focus work. The ranges overlap. No single cause isolated. The production code already defers frost by two frames and suppresses some underlying filters via `body:has(...)`. Option FLIP runs when filtering changes, not on initial open. Trace first open, typing and close independently. A visual simplification alone is insufficient evidence of a fix.

### Functional and accessibility checks

- Opened the dev server and verified Home title/H1. Exercised production preview separately. Chrome returned expected statuses, one H1 and no document overflow across eight routes at both baseline sizes in both themes. Axe-core 4.14.1 reported zero violations for WCAG 2 A/AA, 2.1 A/AA and 2.2 AA tags on those 32 states plus four open palettes. This does not establish conformance.
- Additional light viewport checks across eight routes at 320, 390, 640, 768 and 1024 found the Colophon overflow at 320. SVG tokens have no tab stops. The highlight switch cannot select each token. Test keyboard, touch and assistive technology separately.
- Ctrl+K focused query, “prep” returned two matches, ArrowDown and Escape exercised, trigger focus restored in four contexts. Tested terminal whoami/ls/theme, persisted Ink, `/#skills` → `/about#toolbox`, OpenPrep hash and node disclosure, and reduced motion + transparency together (no pane animation or modal blur).
- With scripts disabled, all eight routes had visible main H1 and hidden command trigger at 360 px. A stub modelContext registered both tools, Gemini returned COMSATSPrepHub and profile returned absolute WebP URL. Native WebMCP integration unverified.
- [README](../../README.md) covers startup and environment. [Rebuild report](../../PORTFOLIO-REBUILD.md) records an older SPA migration. [Design report](../../DESIGN_REPORT.md) mixes prior issues with implementation proposals. Its obsolete aurora, missing lens and unused CV.png/photo.jpeg references do not describe current src/public. [Motion report](../../MOTION-MATERIALS.md) recorded mobile Lighthouse Performance 95/98/100, LCP 0.77/1.21/0.84 s and zero CLS for Home/OpenPrep/About. Those figures and its 7.77 kB JS estimate are historical.
- No fresh Lighthouse, field data, physical phone, Safari/Firefox, real screen reader, full zoom audit, production delivery, clipboard write, PDF-present build or reel render. QA tooling was isolated outside the repo. No package manifest changes.
