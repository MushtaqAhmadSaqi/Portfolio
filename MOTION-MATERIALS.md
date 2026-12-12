# The Lab Notebook · Motion and materials

## 4. Code

The production implementation is in the workspace. The approved copy and routes remain the source of the experience. The existing project screenshots have 540 px renditions for smaller displays.

| Area | Source |
|---|---|
| Materials, theme variants, frosted fallbacks and elevation | [materials.css](src/styles/materials.css) |
| Durations, curves and Motion spring presets | [motion-tokens.ts](src/scripts/motion-tokens.ts) · [spring-css.ts](src/lib/spring-css.ts) · [motion.css](src/styles/motion.css) |
| Pointer attraction, inertial preview movement and edge light | [pointer-motion.ts](src/scripts/pointer-motion.ts) · [ProjectPreview.astro](src/components/ProjectPreview.astro) |
| Interactive hero relief, line masks, attention paths, section reveals, counters and photo depth | [HomeIntro.astro](src/components/HomeIntro.astro) · [hero-ridge.ts](src/scripts/hero-ridge.ts) · [ridge-math.ts](src/lib/ridge-math.ts) · [Attention.astro](src/components/Attention.astro) · [EvidenceCount.astro](src/components/EvidenceCount.astro) · [notebook-motion.ts](src/scripts/notebook-motion.ts) |
| Shared previews, portrait continuity, FLIP fallback, theme reveal and reading progress | [continuity.ts](src/scripts/continuity.ts) · [case-study page](src/pages/projects/%5Bslug%5D.astro) |
| Shared modal controller, palette, disclosure reflow, theater showreel and terminal | [modal.ts](src/scripts/modal.ts) · [CommandPalette.astro](src/components/CommandPalette.astro) · [commands.ts](src/scripts/commands.ts) · [Showreel.astro](src/components/Showreel.astro) · [showreel.ts](src/scripts/showreel.ts) · [layout-motion.ts](src/scripts/layout-motion.ts) · [Architecture.astro](src/components/Architecture.astro) · [about.astro](src/pages/about.astro) |
| Contact, copy confirmation and global UI | [Contact.astro](src/components/Contact.astro) · [MorphIcon.astro](src/components/MorphIcon.astro) · [Notebook.astro](src/layouts/Notebook.astro) |
| Paper fold and design documentation | [404.astro](src/pages/404.astro) · [colophon.astro](src/pages/colophon.astro) |

The primitives use Astro, data attributes, CSS and small TypeScript modules. Motion's DOM spring engine generates the CSS curves at build time and powers the lazy pointer module. The project navigation uses the native browser anchor, including on the FLIP path.

### Rendering refinements (updated in Phase 5)

- Pointer movement updates a single transform on each moving preview in a strict Phase-1-reads / Phase-2-writes rAF pass (`pointer-motion.ts`). A thin, bounded edge-light layer moves independently of the image.
- Both `#command-palette` and `#showreel-dialog` share `createModal` (`src/scripts/modal.ts`): pre-laid-out `visibility: hidden` + `inert` when closed, opening via `dialog.show()` + `.modal-scrim` with synchronous focus, landmark `aria-hidden` scoping, single-element scrolled-header blur suppression, and deferred post-close filter reset. This eliminates Blink's document-wide `showModal()` inert cascade across 638 elements.
- Touch highlights the attention paths with opacity. The theme button switches directly on coarse pointers. The circular theme transition runs on fine-pointer browsers with View Transitions support.
- The homepage Skardu ridge SVG is enhanced on idle with a transparent `hero-ridge.ts` canvas probe and damped pulse that halts `rAF` at rest.
- Reduced motion removes travel, shape transitions, View Transitions, and the interactive ridge canvas. Reduced transparency uses solid surfaces. Shared page transitions and pointer effects require JavaScript or browser support as appropriate. The HTML remains readable without either.

## 5. Performance report

### JavaScript and media (Phase 5 build)

Home delivers **9.89 kB of initial JavaScript gzipped** (within the 10 kB budget). The four fonts total **112.58 kB** (`112,584 B` raw) and stay under the 120 kB budget.

| Feature group | Production JavaScript, gzip | Loading |
|---|---:|---|
| Palette, terminal, theme state, clipboard and deferred reset | 2.58 kB | Initial `CommandPalette` entry |
| Shared `createModal` controller (used by palette and theater player) | 1.13 kB | Initial shared chunk |
| Layout FLIP, disclosure transitions, shared previews, portrait continuity and ink spread | 1.74 kB | Initial shared module |
| Header surface, hero and heading reveals, paper fold, evidence count, parallax fallback and pointer loader | 2.34 kB | Initial `Notebook` entry |
| Local clock, showreel launcher, motion tokens and preload helper | 2.10 kB | Initial `HomeIntro` (0.78 kB), `Showreel` (0.39 kB), `motion-tokens` (0.23 kB), `preload-helper` (0.70 kB) |
| Interactive Skardu contour hero canvas | 3.00 kB | Idle callback on Home when motion/contrast permit |
| Magnetic spring, batched preview tilt and edge light | 4.53 kB | First qualifying fine-pointer movement |
| Showreel Theater Mode controls and media error fallback | 1.45 kB | User click/Enter on Showreel launch |
| Conditional WebMCP registration | 0.62 kB | When `navigator.modelContext` exists |
| Materials, generated CSS springs and keycaps | 0 kB | CSS and build-time spring sampling |

### Production Lighthouse medians (Phase 6)

*Measured against local `astro preview` using `lighthouse@13.8.0` (median of 3 runs per route per form factor; Chrome `158.0.8127.37`, `--headless=new --disable-gpu`). Real-user field telemetry requires live deployment.*

| Route | Mobile Perf / A11y / BP / SEO | Mobile LCP | Desktop Perf / A11y / BP / SEO | Desktop LCP |
|---|---|---|---|---|
| `/` | 98 / 100 / 100 / 100 | 2.20 s | 100 / 100 / 100 / 100 | 0.52 s |
| `/projects/promptdiet` | 99 / 100 / 100 / 100 | 1.89 s | 100 / 100 / 100 / 100 | 0.45 s |
| `/projects/openprep` | 100 / 100 / 100 / 100 | 1.44 s | 100 / 100 / 100 / 100 | 0.33 s |
| `/work` | 97 / 100 / 100 / 100 | 2.27 s | 100 / 100 / 100 / 100 | 0.26 s |
| `/about` | 99 / 100 / 100 / 100 | 1.29 s | 100 / 100 / 100 / 100 | 0.33 s |

### Command palette stress checks (Phase 6 regression)

Playwright drove headless Chrome (`158.0.8127.37`, `--disable-gpu`) across 10 alternating first/warm samples per mode (`360×800` touch tap, `1440×900` click & `Ctrl+K`), simulated 4G, at `4×` CPU slowdown and `1×` standard CPU. See [07-FINAL-QA.md](docs/redesign/07-FINAL-QA.md) for the full Phase 1 → Phase 6 table.

- **Pre-Phase 5 baseline (4× CPU, top):** Open p75 was **264 ms** (tap), **336 ms** (click), **272 ms** (Ctrl+K); close p75 was **152 / 200 / 168 ms**.
- **Phase 6 verified (4× CPU, top):** Open p75 dropped to **80 ms** (tap, warm median 56 ms), **72 ms** (click, warm median 40 ms), and **48 ms** (Ctrl+K, warm median 40 ms); close p75 dropped to **32 / 48 / 48 ms**.
- **Phase 6 verified (1× CPU, top):** Open p75 was **32 ms** (tap, **60.0 FPS** / `17 ms` worst gap), **24 ms** (click), **40 ms** (`Ctrl+K`); close p75 was **16 / 40 / 32 ms**.

### Follow-up measurements

The [updated profile](docs/redesign/06-MOTION-AND-SHOWREEL.md#follow-up-measurements) separates the paired replay from the original lab run. Across ten openings per mode at 4× CPU, top-of-page p75 improved from 232 to 96 ms on tap, 296 to 88 ms on click and 224 to 64 ms on Ctrl+K. The largest frame gap remained 200 ms. The new first-click trace reduced layout from 162.3 to 3.3 ms. Style, paint and layer work still cost time. The comparison uses headless software rendering. Field INP and device GPU cadence remain unknown.

The shared controller accepts one active dialog. The palette query takes focus directly before the background is hidden. The reel uses an inner fullscreen container, keeps keyboard controls available and pauses on close. Stationary keyboard focus on the hero stops the draw loop. Browser-cache restoration preserves the installed controls.

## 6. Self-check

| Check | Result |
|---|---|
| Each effect serves a purpose | The preview follows the active project, surface depth identifies floating controls, the Skardu contour responds cleanly to pointer/keyboard probing with zero idle loop, and the attention map explains one idea. |
| Content and navigation survive without JavaScript | The static pages, native project links, `<noscript>` showreel player and disclosures stay usable. The hero and counts render at their final states. |
| Reduced motion and reduced transparency | Checked in Chromium: zero active Web Animations, hidden interactive ridge canvas/controls, opaque modal scrims and no backdrop blur. |
| Both themes are readable over glass | Worst-case Paper contrast is 4.96:1 for secondary text and 5.10:1 for accent text. Ink gives 5.40:1 and 5.70:1 respectively. Control outlines exceed 3:1. The colophon calculates these values from the theme tokens. |
| Cheap-phone & cross-browser motion | Phase 6 verified `4×` CPU top open p75 at 80 / 72 / 48 ms (<100 ms target) and Chrome `158` / Edge `159` / WebKit `27.2` compatibility; physical mobile hardware, real Safari, Firefox, and screen readers remain post-deploy checks. |
