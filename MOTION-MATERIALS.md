# The Lab Notebook · Motion and materials

## 4. Code

The production implementation is in the workspace. The approved copy and routes remain the source of the experience. The existing project screenshots have 540 px renditions for smaller displays.

| Area | Source |
|---|---|
| Materials, theme variants, frosted fallbacks, elevation and grain | [materials.css](src/styles/materials.css) · [paper-grain.svg](public/media/paper-grain.svg) |
| Durations, curves and Motion spring presets | [motion-tokens.ts](src/scripts/motion-tokens.ts) · [spring-css.ts](src/lib/spring-css.ts) · [motion.css](src/styles/motion.css) |
| Pointer attraction, inertial preview movement and edge light | [pointer-motion.ts](src/scripts/pointer-motion.ts) · [ProjectPreview.astro](src/components/ProjectPreview.astro) |
| Hero line masks, attention paths, section reveals, counters and photo depth | [index.astro](src/pages/index.astro) · [Attention.astro](src/components/Attention.astro) · [EvidenceCount.astro](src/components/EvidenceCount.astro) · [notebook-motion.ts](src/scripts/notebook-motion.ts) |
| Shared previews, FLIP fallback, theme reveal and reading progress | [continuity.ts](src/scripts/continuity.ts) · [case-study page](src/pages/projects/%5Bslug%5D.astro) |
| Palette, disclosure reflow and terminal | [CommandPalette.astro](src/components/CommandPalette.astro) · [commands.ts](src/scripts/commands.ts) · [layout-motion.ts](src/scripts/layout-motion.ts) · [Architecture.astro](src/components/Architecture.astro) · [about.astro](src/pages/about.astro) |
| Contact, copy confirmation and global UI | [Contact.astro](src/components/Contact.astro) · [MorphIcon.astro](src/components/MorphIcon.astro) · [Notebook.astro](src/layouts/Notebook.astro) |
| Paper fold and design documentation | [404.astro](src/pages/404.astro) · [colophon.astro](src/pages/colophon.astro) |

The primitives use Astro, data attributes, CSS and small TypeScript modules. Motion's DOM spring engine generates the CSS curves at build time and powers the lazy pointer module. The project navigation uses the native browser anchor, including on the FLIP path.

### Rendering refinements

- Pointer movement updates a single transform on each moving preview. A thin, bounded edge-light layer moves independently of the image.
- The command palette opens on a solid tint with native focus, then settles into frost. The backdrop stays stationary. The desktop aurora moves in a small area behind the palette and pauses when the tab is hidden. Touch uses a static glow.
- Touch highlights the attention paths with opacity. The theme button switches directly on coarse pointers. The circular theme transition runs on fine-pointer browsers with View Transitions support.
- Reduced motion removes travel and shape transitions. Reduced transparency uses solid surfaces. Shared page transitions and pointer effects require JavaScript or browser support as appropriate. The HTML remains readable without either.

## 5. Performance report

### JavaScript and media

Home delivers **7.77 kB of initial JavaScript gzipped**, up **3.95 kB** from the rebuild's 3.82 kB. The 90 kB gate passes. The four fonts total **112.58 kB** and stay under the 120 kB budget.

| Feature group | Production JavaScript, gzip | Loading |
|---|---:|---|
| Palette and terminal, theme state, clipboard and first-open surface enhancement | 2.52 kB | Initial command entry, including existing functionality |
| Layout FLIP, disclosure transitions, shared previews, ink spread and motion preferences | 2.87 kB | Shared initial module |
| Header surface, hero and heading reveals, paper fold, evidence count, parallax fallback and pointer loader | 1.35 kB | Initial layout entry |
| Theme bootstrap, attention control and contact enhancement | 1.03 kB | Initial inline scripts |
| Magnetic spring, velocity tilt and edge light | 3.39 kB | First qualifying fine-pointer movement |
| Materials, grain, generated CSS springs and keycaps | 0 kB | CSS, build-time spring sampling and an SVG tile |

These are emitted chunk sizes. Shared entry points account for related features together. The conditional WebMCP module is outside the motion budget. The 540 px AVIF set occupies 20.61 kB total and lets smaller displays select a smaller image.

### Browser verification

The scripted checks passed for a native shared preview, its FLIP fallback, keyboard palette and disclosures, copy feedback, both themes, the three-surface blur cap, reduced preferences, and JavaScript-disabled navigation. Mobile Chromium at 360 px returned zero axe violations on six routes. The rendered colophon matched the calculated worst-case ratios. Astro built all eight pages and typechecked 29 files without diagnostics.

### Mobile Lighthouse budgets

Lighthouse ran against the local production preview using its standard mobile simulation.

| Route | Performance ≥95 | Accessibility | Best Practices | SEO | LCP <1.8 s | CLS <0.05 |
|---|---:|---:|---:|---:|---:|---:|
| Home | Pass: 95 | 100 | 100 | 100 | Pass: 0.77 s | Pass: 0 |
| OpenPrep | Pass: 98 | 100 | 100 | 100 | Pass: 1.21 s | Pass: 0 |
| About | Pass: 100 | 100 | 100 | 100 | Pass: 0.84 s | Pass: 0 |

### 4× CPU stress checks

Playwright drove headless Chrome with software rendering, 4× CPU slowdown, and a simulated 4G profile. Frame intervals came from `requestAnimationFrame` while exercising each effect. These windows include the triggering interaction. Event Timing reports the maximum in each local interaction sample.

| Interaction | Average sampled cadence | 95th percentile frame interval |
|---|---:|---:|
| Touch attention highlight | 35.0 fps | 33.4 ms |
| Touch palette opening | 37.1 fps | 16.8 ms |
| Fine-pointer preview tracking | 46.1 fps | 33.4 ms |
| Fine-pointer palette opening | 22.0 fps | 50.1 ms |

**60 fps stress gate: fail.** The mobile interaction sample reached **520 ms**, and the desktop sample reached **560 ms**. Opening the native palette was the slowest interaction in both runs, so the **150 ms interaction target also fails in this lab sample**. These measurements leave physical-device cadence and production field INP unverified.

## 6. Self-check

| Check | Result |
|---|---|
| Each effect serves a purpose | The preview follows the active project, surface depth identifies floating controls, and the attention map explains one idea. The ambient motion stays within the palette experience. |
| Content and navigation survive without JavaScript | The static pages, native project links and disclosures stay usable. The hero and counts render at their final states. |
| Reduced motion and reduced transparency | The preference checks cover the figure, theme, palette, preview and glass fallbacks in Chromium. |
| Both themes are readable over glass | Worst-case Paper contrast is 4.96:1 for secondary text and 5.10:1 for accent text. Ink gives 5.40:1 and 5.70:1 respectively. Control outlines exceed 3:1. The colophon calculates these values from the theme tokens. |
| Cheap-phone motion | The simulated 4× CPU run missed the frame-rate and interaction targets. Physical Android and production field checks are open. |
