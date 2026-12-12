# 06 · Motion, interactive hero & showreel

**12 December 2026 · Phase 5 of 6 · Mushtaq Ahmad · Working tree over `ae3155a`.**
[Audit](00-AUDIT.md) · [Design system](01-DESIGN-SYSTEM.md) · [Roadmap](02-ROADMAP.md) · [Progress](03-PROGRESS.md) · [Homepage](04-HOMEPAGE.md)

Phase 5 delivers a restrained, purposeful motion system, an interactive procedural Skardu contour hero, refined project-card micro-interactions, native View Transitions with portrait continuity, CSS scroll-driven case progress and media reveals, a 16-second Remotion showreel with a lazy Theater Mode dialog player, and a structural fix for the Phase 2/4 Command Palette latency failure.

---

## 1. Motion token scale & hierarchy

`src/scripts/motion-tokens.ts` defines five durations emitted into `<head>` by `src/lib/spring-css.ts` alongside build-time sampled `linear()` spring approximations (`press`, `snappy`, `smooth`) and CSS easing variables in `src/styles/tokens.css`:

| Tier | Token / curve | Duration | Applied to |
|---|---|---|---|
| Immediate feedback | `--dur-instant` / `--spring-press` | 100 ms | Active button/icon press (`scale(0.985)`), modal scrim fade |
| Fast micro-interaction | `--dur-fast` / `--ease-out` | 140 ms | Button hover tint, archive arrow glide, modal exit, ridge readout, edge-light fade |
| Standard UI | `--dur-base` / `--spring-snappy` | 200 ms | Link underline draw, modal entrance, attention curve opacity, header transition group |
| Media & route crossfade | `--dur-slow` / `--spring-smooth` | 280 ms | Root View Transition crossfade, project preview zoom (`scale(1.018)`), clip-path attention reveal |
| Editorial & continuity | `--dur-scene` / `--ease-editorial` | 420 ms | Shared preview/portrait morph, hero line entrance, EvidenceCount ease-out, circular theme ink spread |

- **GPU-first properties:** Only `transform`, `opacity`, `border-color`, `background-color`, `color`, and bounded `clip-path` are animated. `box-shadow` transition was removed from `.button` in `src/styles/notebook.css`.
- **No persistent `will-change`:** `[data-motion-moving]` in `src/styles/motion.css` promotes `transform` only while pointer springs are actively settling and clears immediately when settled.
- **No-JS & reduced motion:** All content renders opaque and legible in HTML/CSS without JavaScript. `@media (prefers-reduced-motion: reduce)` suppresses animations, transforms, View Transitions, and interactive hero canvas layers.

---

## 2. Signature interactive hero — Parametric Skardu Contour Explorer

The homepage visual stage (`src/components/HomeIntro.astro`) preserves the exact layout footprint of the static ridge (`aspect-ratio: 720/440` desktop, `2.35` mobile) so mobile above-the-fold project visibility is unchanged.

- **Shared mathematical source:** `src/lib/ridge-math.ts` exports `section(x, t)` (procedural topographic ridge slices inspired by Skardu valleys), `ridgeSlope(x, t)`, and five keyboard waypoints (`West shoulder`, `Main crest`, `East saddle`, `Apricot horizon`, `Valley floor`). `src/pages/ridge-[theme].svg.ts` imports `section` directly so static SVG and runtime Canvas stay identical.
- **Zero-critical-path loading:** `HomeIntro.astro` lazy-imports `src/scripts/hero-ridge.ts` inside `requestIdleCallback` (with `120 ms` `setTimeout` fallback) only when `prefers-reduced-motion` is `no-preference`, `forced-colors` is inactive, and `navigator.connection?.saveData` is not `true`.
- **Interactive behavior:**
  - **Pointer hover / touch drag:** Spring-interpolated reticle tracks `(x, t)` in `720×440` coordinate space (with exact mobile crop projection matching `background-position: center 20%`), illuminating nearby contour slices from `--focus` toward `--accent` with subtle elevation lift and a mono `slice · slope` readout.
  - **Click / tap / Enter / Space:** Dispatches a damped radial contour wave across 36 slices, settling naturally to rest.
  - **Keyboard:** Focusing `.ridge-control` enables `ArrowLeft`/`ArrowRight` waypoint stepping, `Home` reset, `Escape` clear, and polite live-region announcements via `[data-ridge-status]`.
- **Lifecycle & power budget:** `rAF` halts completely (`frame = 0`) when settled, outside the viewport (`IntersectionObserver`), when `document.hidden` is true, or when any modal is open (`notebook:modal`). DPR is capped at `1.5` on narrow screens (`<520 px`) and `2` on desktop. Listeners and observers clean up on `pagehide`.
- **Honesty:** Described in UI copy (`#ridge-note`) and docs as a procedural topographic contour study inspired by Skardu valleys — not live neural-network computation.

---

## 3. Project card interactions

- **Batched rAF loop (`src/scripts/pointer-motion.ts`):** `tick()` now separates **Phase 1 (Batched DOM Reads)** — measuring dirty `getBoundingClientRect()`, `clientWidth`, and `lensEl.offsetWidth` (`lensHalf`) — from **Phase 2 (Batched Writes)**, eliminating interleaved read/write layout thrashing and per-frame `offsetWidth` reads.
- **Modal & data-saver guards:** `pointer-motion.ts` suspends and resets immediately on `notebook:modal` open via `hasOpenModal()`, and `notebook-motion.ts` skips loading it when `saveData` is enabled. Full observer/listener cleanup runs on `pagehide`.
- **Selective tactile feedback (`src/styles/home.css`, `src/styles/editorial.css`):**
  - Home `.work-row`: fine-pointer hover/focus-within scales `.project-preview img` (`1.018`), elevates border to `--control-line`, nudges `.entry-action`, and brightens PromptDiet's 401→13 SVG stream opacity; keyboard `:focus-within` mirrors border tint, shadow opacity, chip reveal, and underline.
  - Work archive `.archive-list a`: subtle `--state-hover` row surface, `1.022` thumbnail scale, and `(3px, -3px)` arrow glide.

---

## 4. Native View Transitions & scroll-driven animations

### Page & portrait continuity (`src/scripts/continuity.ts`, `src/styles/motion.css`)
- **Cross-document View Transitions:** Enabled in `Notebook.astro` `@media (prefers-reduced-motion: no-preference)`. During non-theme route transitions, `:root:not([data-ink-spread]) .site-header` pins `view-transition-name: site-header` so the header stays steady while content crossfades (`280 ms`).
- **Scoped shared elements:** `pageswap` / `pagereveal` assign `notebook-preview-${slug}` (Home ↔ Case, Work Archive ↔ Case, matching slug only) and `notebook-portrait` (Home ↔ About via `data-shared-portrait`) only when `isNearViewport(el)` is true, preventing off-screen travel on Back/Forward navigation. `finished.finally()` and `pageshow` (`event.persisted`) clear all temporary `view-transition-name` and `data-ink-spread` attributes.
- **FLIP fallback:** Updated click selector from `.project-link` to `a[href^="/projects/"]` so Work Archive → Case Study also animates in browsers lacking native cross-document View Transitions.

### Scroll-driven CSS (`src/pages/projects/[slug].astro`, `src/styles/motion.css`)
- Added `.case-progress-bar` fixed beneath the sticky header on case studies, driven by `@supports (animation-timeline: scroll())` (`animation-timeline: scroll(root)` + `scaleX`).
- Retained `--story` view-timeline reading track (`.reading-track::after`) with IntersectionObserver/scroll fallback in `[slug].astro`.
- Added restrained `@supports (animation-timeline: view())` reveal on secondary `.case-prose .case-figure` blocks (`opacity: 0.86; translateY(10px)` → `1; none` over `entry 0% cover 24%`), ensuring figures remain legible without animation support.
- Optimized Home nav active-section `IntersectionObserver` in `Notebook.astro` from 101 thresholds to 8 thresholds + `hashchange` + `pagehide` cleanup.

---

## 5. Rebuilt showreel player & Remotion composition

### Theater Mode player (`src/components/Showreel.astro`, `src/scripts/showreel.ts`)
- **Zero initial video transfer:** The inline stage renders the lazy-loaded `1440×810` poster (`/showreel-poster.jpg`, 85,604 bytes), duration badge (`00:16 · 1440×810`), chapter list, contrast scrim, and Play button (`[data-reel-launch]`). `<noscript>` renders native `<video controls preload="none">`.
- **On-demand Theater Dialog:** Activating `[data-reel-launch]` or Hero `.play-reel` lazy-imports `src/scripts/showreel.ts` (1,448 B gzip) and opens `#showreel-dialog` via `createModal`.
- **Controls & keyboard shortcuts:** Play/Pause (`Space`/`K`), Mute/Unmute (`M`, automatic muted retry if `NotAllowedError`), seekable `<input type="range">` + `ArrowLeft`/`ArrowRight` (±2 s), Fullscreen (`F`, auto-hidden when `!document.fullscreenEnabled`), and `Escape`/backdrop close with synchronous pause, fullscreen exit, and focus restoration.
- **Media-error fallback:** `<video src="/showreel.mp4" preload="none">` fires `error` / `NETWORK_NO_SOURCE` cleanly on 404 or decode failure, revealing native `video.controls = true` and a direct MP4 link (`[data-reel-fallback]`).
- **Transcript:** Updated `<details>` description covers all six scenes accurately.

### Updated 16-second Remotion storyboard (`showreel/`)
- **Specs:** `1920×1080` logical composition rendered at `--scale 0.75` (`1440×810`), 30 fps, 480 frames (`16.0 s`), H.264 `yuv420p`, CRF 23. Output: `public/showreel.mp4` (**3,116,150 bytes**), `public/showreel-poster.jpg` (**85,604 bytes**, frame 42).
- **Palette & fonts:** Obsidian Glass (`#101619` canvas, `#182125` surface, `#F6AE77` apricot, `#99DCDD` focus) with bundled `@fontsource` WOFF2 Instrument Serif (normal + italic), Inter, and JetBrains Mono (`showreel/src/fonts.ts`), reading screenshots directly from `public/media/` (`showreel/remotion.config.ts`).
- **Scenes (overlapping 12-frame dissolves):**
  1. `0–84`: Identity (`Mushtaq Ahmad`, Frontend Engineer & Applied AI Developer, COMSATS Islamabad, CGPA 3.60/4.00) + parametric Skardu ridge SVG.
  2. `72–162`: PromptDiet (`401 → 13` Webpack + Jest fixture, `media/promptdiet.webp`).
  3. `150–240`: OpenPrep (co-founded with Mehdi Ali Qoli, `12,100+ MCQs`, `media/openprep.webp` → `media/openprep-subjects.webp`).
  4. `228–318`: COMSATSPrepHub (4-stage quiz validation pipeline + NAT calculator, `media/comsatsprephub.webp` → `media/comsats-nat.webp`).
  5. `306–396`: ReGongches (Gilgit-Baltistan WordPress/WooCommerce storefront, `media/regongches.webp` → `media/regongches-shop.webp`).
  6. `384–480`: Closing frame (`MA · The Lab Notebook`, `Mushtaq Ahmad`, `mushtaqahmad.vercel.app`, GitHub, Islamabad).
- **Render commands:**
  ```sh
  npm --prefix showreel install --no-package-lock
  npm run render:showreel
  ```
  (Pass `--browser-executable="C:\Program Files\Google\Chrome\Application\chrome.exe"` on Windows if Remotion headless shell is not downloaded separately.)

---

## 6. Command Palette performance diagnosis & benchmarks

### Root-cause diagnosis (Chrome CDP Trace on unmodified Phase 4)
Unmodified `#command-palette` was profiled under 4× CPU throttling in headless Chrome (`--disable-gpu`) via `Tracing.start`:
- First `Ctrl+K` took **416 ms** (`31.6 FPS`, `350 ms` gap): `dialog.showModal()` triggered **163.6 ms Layout** (158/912 dirty objects) and **127.0 ms UpdateLayoutTree** across **638 elements** due to Blink's top-layer `inert` propagation across the document + tearing down/rebuilding the `display: none` dialog LayoutObject subtree. First pointer click reached **656 ms** (`22.2 FPS`, `567 ms` gap).
- `Escape` close took **264 ms** (`177.3 ms UpdateLayoutTree` across **548 elements** + synchronous filter reset).

### Optimizations implemented
1. **Shared pre-laid-out modal controller (`src/scripts/modal.ts`):** Uses `visibility: hidden` + `inert` when closed (keeping the LayoutObject tree intact under `:root[data-enhanced]`), opens via `dialog.show()` + dedicated `.modal-scrim` (`contain: strict`), sets `aria-modal="true"`, focuses synchronously, and marks only the top-level background landmarks (`header`, `main`, `footer`, `.skip-link`) `aria-hidden="true"` without triggering Blink's 638-element `showModal()` cascade.
2. **Scoped header filter suppression (`src/styles/materials.css`):** Toggles `data-modal-open` only on `.site-header` when `[data-scrolled]` is active, disabling its `8px` blur without `:has()` invalidation.
3. **Pure compositor open/close & lighter elevation (`src/styles/notebook.css`, `materials.css`):** `translate3d(0, -6px, 0)` + `opacity` (removing `scale()` text re-rasterization and specular gradient layer), `contain: layout style paint`, and crisp `12px/28px` shadow.
4. **Command script cleanup (`src/scripts/commands.ts`):** Delegated click handler on `#command-options`, single-pass `filter()` with query short-circuit, `getClientRects()` removed from `Tab` trap, and `170 ms` deferred reset after close (flushed synchronously if reopened early).

### Before-and-after measurements (`scripts/qa/palette.mjs`)
Headless Chrome `158.0.8127.37`, `--disable-gpu`, light scheme, 10 alternating first/warm samples per mode (`360×800` touch tap, `1440×900` click & `Ctrl+K`), simulated 4G (`150 ms` RTT). *Note: These are single-interaction lab Event Timing samples under synthetic emulation, not real-user field INP.*

| Scenario & mode | Open p75 before → after (ms) | First / warm median after (ms) | Max open after (ms) | Type / close p75 after (ms) | Median open FPS before → after | Worst gap after (ms) |
|---|---:|---:|---:|---:|---:|---:|
| **4× CPU · Top · Tap** | 264 → **136** | 136 / 80 | 168 | 56 / 64 | 45.7 → 42.2 | 217 |
| **4× CPU · Top · Click** | 336 → **120** | 112 / 64 | 144 | 48 / 64 | 38.8 → 45.8 | 183 |
| **4× CPU · Top · Ctrl+K** | 272 → **88** | 80 / 64 | 112 | 48 / 72 | 49.8 → 49.7 | 83 |
| **4× CPU · Scrolled `#work` · Tap** | 312 → **232** | 232 / 112 | 280 | 48 / 80 | 46.6 → 49.4 | 183 |
| **4× CPU · Scrolled `#work` · Click** | 296 → **192** | 192 / 112 | 248 | 56 / 112 | 41.7 → 41.9 | 217 |
| **4× CPU · Scrolled `#work` · Ctrl+K** | 224 → **128** | 128 / 64 | 192 | 48 / 88 | 45.7 → 46.2 | 150 |
| **1× CPU · Top · Tap** | — → **32** | 32 / 32 | 32 | 24 / 16 | — → **60.0** | 17 |
| **1× CPU · Top · Click** | — → **32** | 32 / 16 | 32 | 24 / 40 | — → 53.8 | 50 |
| **1× CPU · Top · Ctrl+K** | — → **32** | 24 / 16 | 80 | 24 / 40 | — → 52.5 | 50 |

- Processing time median at top dropped **112 → 30.5 ms** (tap) and **109 → 27.5 ms** (click) under 4× CPU, and **4.5–5 ms** at 1× CPU.
- **Honest gate accounting:** Standard 1× CPU passes ≤ 100 ms across all modes (**32 ms p75**) and hits 60.0 FPS on tap. Under 4× CPU software rendering (`--disable-gpu`), `Ctrl+K` at top (**88 ms p75**) and all warm medians at top (**64–80 ms**) pass `<100 ms`, while first-open tap/click and immediate post-scroll `scrollIntoView()` samples still experience 43.5–78.5 ms synthetic input/paint delay and 42–50 FPS cadence under `--disable-gpu`.

---

## 7. Accessibility, browser compatibility & budgets

| Capability | Fallback behavior |
|---|---|
| `prefers-reduced-motion: reduce` | Disables ridge canvas/control, pointer springs, View Transitions, scroll timelines, modal transforms; `0` active Web Animations verified. |
| `prefers-reduced-transparency: reduce` | Header/chips/palette stay opaque (`backdrop-filter: none`), modal scrim turns solid `--ink-canvas`. |
| `forced-colors: active` | Hides decorative ridge layers; enforces `Canvas` / `CanvasText` / `Highlight` on dialogs, scrims, buttons, and selected options. |
| `javaScriptEnabled: false` | All headings, copy, static ridge SVG, native `<video controls>` inside `<noscript>`, project links, and native `<details>` work cleanly. |
| No native `onpageswap` / `onpagereveal` | `continuity.ts` falls back to `sessionStorage` FLIP receipt (`2.5 s` TTL) for project cards or instant native anchor navigation. |
| No `animation-timeline: scroll()/view()` | Case study keeps IntersectionObserver/scroll `--reading-progress` fallback and static visible figures. |

### Production bundle accounting (`dist/_astro/`)
- **Home initial JS:** `Notebook` (2,338 B) + `CommandPalette` (2,567 B) + `continuity` (1,739 B) + `modal` (1,108 B) + `motion-tokens` (230 B) + `HomeIntro` (776 B) + `Showreel` (399 B) + `preload-helper` (704 B) = **9,861 B gzip** (within ≤ 10 kB budget).
- **Conditional / idle-loaded JS (outside initial path):** `pointer-motion.js` **4,527 B gzip** (≤ 5 kB), `hero-ridge.js` **2,905 B gzip**, `showreel.js` **1,448 B gzip**, `webmcp.js` **616 B gzip**.
- **CSS:** `Notebook.css` **9,608 B gzip** + `index.css` **2,849 B gzip** = **12,457 B gzip** (within ≤ 14 kB budget).

---

## 8. Remaining work for Phase 6

- Cross-browser engine testing on **Safari/WebKit** and **Firefox** (including View Transitions fallback, `dialog.show()` + `inert`, and `showreel.mp4` H.264 playback).
- Physical **Android and iOS** touch/hardware-GPU cadence testing (separating software `--disable-gpu` overhead from real mobile GPUs).
- Manual **screen-reader** pass (NVDA/VoiceOver) across `#command-palette`, `#showreel-dialog`, and `.ridge-control`.
- **400% browser zoom** reflow, fresh **Lighthouse** audit, PDF-present résumé fixture check, and mocked/live contact verification.
