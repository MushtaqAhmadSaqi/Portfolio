# DESIGN_REPORT.md — *The Lab Notebook* Multi-Material Visual System Redesign

> **Handoff Target:** Gemini 4 Neon (implementation model)  
> **Scope:** Visual layer, multi-material hierarchy, motion system, accessibility, and performance architecture for Mushtaq Ahmad's portfolio (`mushtaq-ahmad-lab-notebook` v3.0.0).  
> **Non-Goals:** Copy, project narratives, MDX frontmatter data, domain routes, SEO/JSON-LD, and WebMCP integrations remain unchanged unless explicitly noted.

## Table of Contents

- **Part 1 (This Output)**
  - [1. Project Audit](#1-project-audit)
    - [1.1 Tech Stack & Dependencies](#11-tech-stack--dependencies)
    - [1.2 UI-Relevant File Tree](#12-ui-relevant-file-tree)
    - [1.3 Current Design Inventory](#13-current-design-inventory)
    - [1.4 Identified Problems](#14-identified-problems)
    - [1.5 Component-by-Component Verdict](#15-component-by-component-verdict)
  - [2. Reference Research (2025–2026)](#2-reference-research-20252026)
    - [2.1 Reference Board](#21-reference-board)
    - [2.2 Trend Synthesis](#22-trend-synthesis)
    - [2.3 Anti-Patterns & Mitigations](#23-anti-patterns--mitigations)
  - [3. Design Direction](#3-design-direction)
    - [3.1 Concept: *Tactile Monograph*](#31-concept-tactile-monograph)
    - [3.2 Alternatives Considered & Recommendation](#32-alternatives-considered--recommendation)
    - [3.3 Material Role Map](#33-material-role-map)
    - [3.4 Design Tokens (Light + Dark, Contrast-Verified)](#34-design-tokens-light--dark-contrast-verified)
    - [3.5 Exact Material CSS & SVG Recipes](#35-exact-material-css--svg-recipes)
- **Part 2 (Delivered After "continue")**
  - 4. UX & Motion Specification
  - 5. Accessibility & Performance Guardrails
  - 6. Implementation Plan for Gemini 4 Neon
  - 7. Open Questions & Missing Assets
  - Self-Critique

---

## 1. Project Audit

### 1.1 Tech Stack & Dependencies

| Layer | Technology | Declared (`package.json`) | Installed (`node_modules`) | Notes |
|---|---|---:|---:|---|
| Framework / SSG | Astro (static MPA, `build.format: 'file'`) | `^6.0.0` | `6.4.8` | Zero-hydration static HTML + native `<script>` islands |
| Content | `@astrojs/mdx` + Astro Content Collections | `^5.0.0` | `5.0.6` | 4 case studies in `src/content/projects/*.mdx` |
| Language / Check | TypeScript + `@astrojs/check` | `~5.9.3` / `^0.9.0` | `5.9.3` / `0.9.12` | Strict TS (`noUncheckedIndexedAccess`, `noUnusedLocals`, `noUnusedParameters`) |
| Styling | Hand-authored vanilla CSS (`src/styles/*.css`) | — | — | No Tailwind, no CSS-in-JS, no Sass; Vite `7.3.8` CSS bundler |
| Animation / Physics | `motion-dom` (vanilla spring generator only) | `^15.0.1` | `15.0.1` | Used at build time (`spring-css.ts`) and lazy-loaded in `pointer-motion.ts` |
| Self-Hosted Fonts | `@fontsource/instrument-serif`, `@fontsource-variable/inter`, `@fontsource/jetbrains-mono` | `^5.2.0` each | `5.3.0` each | 4 Latin WOFF2 files preloaded in `Notebook.astro` (`112.58 KB` total) |
| OG Generation | `satori` + `sharp` | `^0.18.4` / `^0.34.0` | `0.18.4` / `0.34.5` | Build-time PNG cards at `src/pages/og/[card].png.ts` |
| Analytics | `@vercel/analytics` (gated by `PUBLIC_ENABLE_ANALYTICS`) | `^2.0.0` | `2.0.1` | Disabled by default in `.env.example` |
| Showreel (isolated) | Remotion `^4.0.280` + React `^19.0.0` | `showreel/package.json` | Standalone | Excluded from main build; outputs `public/showreel.mp4` |
| Runtime / Hosting | Node `>=22.12.0`, Vercel (`cleanUrls: true`, `trailingSlash: false`) | `vercel.json` | — | Canonical site: `https://mushtaqahmad.vercel.app` |

### 1.2 UI-Relevant File Tree

```text
├── astro.config.mjs                    # Static Astro config, MDX integration
├── package.json                        # Root dependencies & scripts
├── src/
│   ├── content.config.ts               # Zod schema for `projects` collection
│   ├── data/
│   │   └── profile.ts                  # Identity, approach, lab, timeline, skills, resume check
│   ├── content/projects/
│   │   ├── openprep.mdx                # Case study 01 (home: true, has preview)
│   │   ├── comsatsprephub.mdx          # Case study 02 (home: true, has preview)
│   │   ├── edulearn.mdx                # Case study 03 (home: true, has preview)
│   │   └── hotel-management-system.mdx # Case study 04 (home: false, proof-only)
│   ├── layouts/
│   │   └── Notebook.astro              # Global shell: head/fonts/inline springs/header/footer/toast/palette
│   ├── pages/
│   │   ├── index.astro                 # Home: Hero+Attention, Selected work, Approach, Lab, Timeline, Contact
│   │   ├── about.astro                 # Bio, portrait, skills dl, Remotion showreel video + disclosure
│   │   ├── colophon.astro              # Live computed token & WCAG contrast documentation
│   │   ├── 404.astro                   # Not found page with folded-corner note card
│   │   ├── projects/[slug].astro       # Case study template, sticky TOC + reading progress bar
│   │   └── og/[card].png.ts            # Satori+Sharp OG image generator
│   ├── components/
│   │   ├── Attention.astro             # Hero SVG Bezier attention plot + highlight toggle
│   │   ├── Architecture.astro          # 4-node horizontal system flow SVG + <details> accordion
│   │   ├── CommandPalette.astro        # Native <dialog> ⌘K search + embedded mini-terminal + aurora div
│   │   ├── Contact.astro               # Email copy button + Formspree / mailto form
│   │   ├── EvidenceCount.astro         # Animated numeric metric span (12,100 / 1,001)
│   │   ├── MorphIcon.astro             # Copy → Checkmark SVG clip-path morph icon
│   │   ├── ProjectEvidence.astro       # Optional metrics <dl> (currently unstyled in CSS)
│   │   └── ProjectPreview.astro        # Responsive AVIF/WebP 1080×680 figure + edge-light strip
│   ├── lib/
│   │   └── spring-css.ts               # Build-time `motion-dom` spring → CSS `linear()` generator
│   ├── scripts/
│   │   ├── motion-tokens.ts            # Shared durations, spring physics, media query helpers
│   │   ├── notebook-motion.ts          # Scroll sentinel, lazy pointer loader, reveals, counters, parallax
│   │   ├── pointer-motion.ts           # Lazy rAF loop: magnetic CTAs, preview tilt/edge-light, glass spotlight
│   │   ├── commands.ts                 # Theme switcher, toast, clipboard, ⌘K search/kbd nav, terminal
│   │   ├── continuity.ts               # Circular View Transition theme reveal + shared-preview continuity
│   │   ├── layout-motion.ts            # WAAPI FLIP row filtering & <details> disclosure transitions
│   │   └── webmcp.ts                   # Lazy `navigator.modelContext` tool registration
│   └── styles/
│       ├── tokens.css                  # Fonts, fluid type, spacing, Paper/Ink palette, legacy motion vars
│       ├── notebook.css                # Layout, components, responsive queries, base a11y rules
│       ├── materials.css               # Surface tokens, frosted glass, keycaps, paper cards, shadows
│       └── motion.css                  # View transitions, keyframes, scroll-driven animations, morph icon
└── public/
    ├── favicon.svg                     # Vermilion MA monogram
    ├── media/                          # paper-grain.svg + AVIF/WebP project screenshots + mushtaq portrait
    ├── resume.webp                     # Active fallback résumé (399 KB)
    ├── showreel.mp4 / showreel-poster.jpg
    ├── CV.png                          # UNUSED 11.00 MB asset (11,534,310 bytes)
    └── photo.jpeg                      # UNUSED 156 KB asset
```

### 1.3 Current Design Inventory

- **Color Palette** ([tokens.css](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/styles/tokens.css), [materials.css](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/styles/materials.css)): Warm editorial dual-theme system — **Paper** (light: `#f4f1ea` bg, `#ece8df` surface, `#161513` text, `#6b675f` muted, `#d9d4c8` rule, `#827c70` control, `#a83121` accent) and **Ink** (dark: `#0f0f0d` bg, `#171714` surface, `#ece9e1` text, `#8e8a80` muted, `#2a2925` rule, `#777269` control, `#ff765f` accent), derived from vermilion `#e5482d`. Frosted glass uses `92%` `#f7f3ec` (Paper) and `94%` `#191918` (Ink) with `blur(16px) saturate(140%)`.
- **Typography** ([tokens.css](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/styles/tokens.css)): `Instrument Serif` (400 regular & italic, display headings `26–116px`, `1.02` line-height, `-0.02em` tracking), `Inter` variable (`100–900`, body `17–18px` via `clamp()`, `1.6` line-height, `tabular-nums`, `68ch` measure), `JetBrains Mono` (`400`, `13px`, uppercase eyebrows at `+0.075em` tracking).
- **Spacing & Geometry** ([tokens.css](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/styles/tokens.css)): 4px modular ramp (`4, 8, 12, 16, 24, 32, 48, 64, 96, 128, 160px`), `75rem` (`1200px`) max shell, fluid gutter `clamp(16px, 4vw, 64px)`, uniform `4px` (`0.25rem`) border-radius across every component, `1px` rules, `44px` (`2.75rem`) minimum interactive target.
- **Materials** ([materials.css](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/styles/materials.css)): Matte paper + `48×48px` SVG grain tile (`paper-grain.svg`), inset surface, paper tint cards (`.lab-grid article`, `.notebook-note`, `.case-meta`), frosted glass (scrolled header, toast, command palette), keycap inset shadow (`.shortcut kbd`, `.theme-toggle`). `--material-liquid` is currently a placeholder alias pointing to `--material-frosted`.
- **Motion** ([motion.css](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/styles/motion.css), [spring-css.ts](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/lib/spring-css.ts), [pointer-motion.ts](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/scripts/pointer-motion.ts), [continuity.ts](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/scripts/continuity.ts), [layout-motion.ts](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/scripts/layout-motion.ts)): Build-time `linear()` spring injection (`snappy`, `smooth`, `soft`, `bouncy`); lazy-loaded fine-pointer `rAF` loop for magnetic CTAs (`±6px`), 3D preview tilt + edge-light, and command-palette cursor-tracked border spotlight; `animation-timeline: view()` scroll reveals + case-study reading progress with IO fallback; cross-document View Transitions (`pageswap`/`pagereveal`) with `sessionStorage` FLIP fallback; circular `clip-path` theme toggle transition; WAAPI FLIP row filtering; SVG `clip-path: path()` copy→check icon morph.
- **Measured Baseline** ([phase45-lighthouse.log](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/.astro/phase45-lighthouse.log), [phase45-timings.log](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/.astro/phase45-timings.log), [MOTION-MATERIALS.md](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/MOTION-MATERIALS.md)): Mobile Lighthouse `95/100/100/100` (Home, LCP `0.77s`, CLS `0`, TBT `270ms`), `98/100/100/100` (OpenPrep), `100/100/100/100` (About). Initial JS: `7.77 KB gz`. **However, 4× CPU stress gate FAILED:** desktop palette open `22.0 fps` (`50.1ms` p95), interaction latency `520ms` mobile / `560ms` desktop (exceeding the `150ms` INP gate by >3.5×).

### 1.4 Identified Problems

1. **INP & 4× CPU Frame-Rate Failure on Command Palette Open (`520–560ms`, `22 fps`)**: Opening `#command-palette` in [commands.ts](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/scripts/commands.ts) triggers `dialog.showModal()` + `backdrop-filter: blur(16px)` + `.command[open]::before` with `filter: blur(2px)` + animated `.palette-aurora` radial gradient + synchronous `flipRows` bounding-rect reads. Even with `data-glass-ready` deferral, the initial modal composite + `::before` blur filter causes `311–363ms` event processing time on throttled CPUs.
2. **Duplicate & Conflicting CSS Architecture**: [tokens.css](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/styles/tokens.css) declares legacy `--micro`, `--ui`, `--section`, `--ease`, while [materials.css](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/styles/materials.css) declares `--dur-*` and `--ease-*`. [notebook.css](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/styles/notebook.css) and `materials.css` both declare conflicting `.command::backdrop` (`65%` vs `64%`) and `.project-preview` (`overflow: hidden` vs `overflow: clip`, duplicated borders/backgrounds).
3. **Unfinished Multi-Material System**: Only flat/matte + frosted glass are genuinely implemented. `--material-liquid: var(--material-frosted)` is a stub with no SVG `feDisplacementMap` refraction; Neumorphism is reduced to a 1px bevel on `<kbd>`; Claymorphism does not exist (404 uses a flat CSS dog-ear); Neubrutalism does not exist (and `.lab-grid article:hover` applies an awkward `rotate(-.3deg)` tilt that looks accidental). Uniform `4px` radius flattens all material identity.
4. **Dead & Bloated Assets / Unstyled Components**:
   - `public/CV.png` (**11.00 MB**) and `public/photo.jpeg` (**156 KB**) are completely unreferenced anywhere in `src/` yet ship in `dist/` on every deploy.
   - `ProjectEvidence.astro` emits `<dl class="project-evidence">` with **zero CSS rules** in any stylesheet.
   - `src/pages/projects/[slug].astro` uses `.case-rail` and `.case-prose` classes with no styling rules.
   - `src/data/profile.ts` links to `/resume.webp` (an image of a résumé, inaccessible to screen readers) because `public/resume.pdf` is missing.
5. **Accessibility Gaps**:
   - `prefers-contrast: more` has **zero CSS support** across the entire codebase.
   - `forced-colors: active` only overrides `.site-header[data-scrolled]` and `.surface-glass`, ignoring `.command-list li[aria-selected=true]` (which relies on `box-shadow: inset 2px 0 var(--accent)` — stripped in Windows High Contrast Mode) and `.status-dot`.
   - `prefers-reduced-transparency` is unsupported in Safari and Firefox by default; high glass opacity (`92–94%`) currently hides the glass aesthetic while still risking edge issues if reduced without paired glass-specific foreground tokens.
   - On small viewports (`≤ 33rem`), `.attention-plot` is squashed to `block-size: 5.75rem`, compressing SVG token labels (`12px` mono) below comfortable legibility.
6. **Pointer-Motion Overhead**: [pointer-motion.ts](file:///d:/PastPaperPrep/Portfiolo/Portfolio/Portfolio/src/scripts/pointer-motion.ts) re-measures all targets on every `scroll` event (setting `measure = true` and calling `schedule()`), triggering unnecessary `getBoundingClientRect()` cycles and `rAF` frames during scrolling even when the cursor is stationary.

### 1.5 Component-by-Component Verdict

| File / Component | Verdict | One-Line Rationale |
|---|---|---|
| `src/layouts/Notebook.astro` | **RESTYLE** | Keep semantic shell, preloads, and inline theme bootstrap; mount global SVG Liquid Glass `<defs>`, clean `<header>` glass transition, and update primitive hooks. |
| `src/styles/tokens.css` | **REBUILD** | Replace dual legacy/new tokens with unified color, fluid type, per-material radii, layered hue-tinted elevation, material recipes, motion, and z-index tokens. |
| `src/styles/materials.css` | **REBUILD** | Implement all 6 intentional materials (Flat, Frosted Glass, Liquid Glass + SVG displacement, Neumorphism, Claymorphism, Neubrutalism) with full `@supports` and preference fallbacks. |
| `src/styles/notebook.css` | **RESTYLE** | Deduplicate overlapping selectors, add `.project-evidence` styles, refine Work/Lab/About/Case layouts to enforce 85%+ flat calm hierarchy. |
| `src/styles/motion.css` | **RESTYLE** | Remove expensive `.command[open]::before` blur filter and `.palette-aurora`; add clay squash-bounce, brutal press-collapse, and lens reveal keyframes. |
| `src/components/Attention.astro` | **REBUILD** | Upgrade hero figure into the **Signature Moment** by adding the cursor-tracked Liquid Glass Optical Lens (`<LiquidGlass>`) + tactile Neumorphic highlight switch (`<NeuControl>`). |
| `src/components/CommandPalette.astro` | **RESTYLE** | Remove `.palette-aurora` div; style `<dialog>` with fast Frosted Glass (`<GlassSurface>`), Neumorphic `<kbd>` footer hints, and Claymorphic zero-results state (`<ClayCard>`). |
| `src/components/ProjectPreview.astro` | **RESTYLE** | Keep responsive AVIF/WebP + shared preview continuity; add Frosted Glass hover metadata chip (`.preview-chip`) and restrained specular edge light. |
| `src/components/Architecture.astro` | **RESTYLE** | Keep accessible 4-node SVG + `<details>` disclosure; crisp up node tokens, active state indicator, and spacing on Flat/Inset surface. |
| `src/components/Contact.astro` | **RESTYLE** | Keep Formspree + `mailto:` fallback and `MorphIcon`; add full interactive state styling (focus, loading spinner, success/error banners) on calm Flat surface. |
| `src/components/MorphIcon.astro` | **KEEP** | Clean zero-JS `clip-path: path()` copy→check morph with opacity fallback; refine stroke/timing tokens only. |
| `src/components/EvidenceCount.astro` | **KEEP** | Zero-CLS tabular-nums layout with `.sr-only` final value; works cleanly without JS. |
| `src/components/ProjectEvidence.astro` | **RESTYLE** | Add missing `.project-evidence` grid/card styling on Flat Inset surface so optional benchmark metrics render cleanly when populated. |
| `src/pages/index.astro` | **RESTYLE** | Apply Liquid Glass CTA capsule (Hero), Neubrutalist index badges + stack tags (`#work`) and quarantined Lab cards (`#lab-log`), keeping ~85% flat. |
| `src/pages/projects/[slug].astro` | **RESTYLE** | Keep sticky TOC and reading progress; add Neubrutalist project number + stack tags in overview, keep prose 100% Flat/Minimal. |
| `src/pages/about.astro` | **RESTYLE** | Keep narrative + portrait + Remotion showreel; add 3 compact Claymorphic category emblems (`<ClayCard variant="badge">`) for the "Tools I use" groups. |
| `src/pages/404.astro` | **REBUILD** | Replace flat dog-ear paper fold with a warm Claymorphic illustrative card (`<ClayCard variant="empty">`) and tactile squash-bounce interaction. |
| `src/pages/colophon.astro` | **RESTYLE** | Update live token parser and contrast tables to document all 6 materials, new token names, and verified worst-case glass/liquid ratios. |
| `src/pages/og/[card].png.ts` | **KEEP** | Matches Paper/Ink editorial palette; update color constants only if accent/bg values shift (they stay aligned). |
| `src/pages/notebook.json.ts`, `robots.txt.ts`, `sitemap.xml.ts` | **KEEP** | Clean static metadata endpoints; no visual surface. |
| `src/lib/spring-css.ts` & `src/scripts/motion-tokens.ts` | **RESTYLE** | Add `press`, `clay`, and `lens` spring presets and `useReducedTransparency()` helper; keep build-time `linear()` generation. |
| `src/scripts/pointer-motion.ts` | **REBUILD** | Fix scroll-triggered `rAF`/layout-thrashing; add Liquid Glass optical lens tracking + specular highlight (`--mx`/`--my`) with off-screen IO pausing. |
| `src/scripts/commands.ts` | **RESTYLE** | Eliminate `520ms` open bottleneck by removing deferred blur-reflow thrash and batching DOM writes; keep keyboard navigation, terminal, and legacy hash routing. |
| `src/scripts/continuity.ts` & `layout-motion.ts` & `notebook-motion.ts` | **KEEP** | Solid native View Transitions, FLIP, and `animation-timeline: view()` fallbacks; wire new `[data-clay-bounce]` and pause off-screen observers. |
| `src/scripts/webmcp.ts` | **KEEP** | Zero initial bundle cost; lazy-loaded only when `navigator.modelContext` exists. |
| `public/CV.png` & `public/photo.jpeg` | **REMOVE** | Unused legacy assets (`11.00 MB` + `156 KB`) polluting `dist/` and repository weight. |
| **New Primitives (`src/components/primitives/`)** | **ADD** | `<GlassSurface>`, `<LiquidGlass>`, `<NeuControl>`, `<ClayCard>`, `<BrutalTag>`, `<Magnetic>`, `<Reveal>`, `<SpotlightCard>` — strict Astro components enforcing tokens and fallbacks. |

---

## 2. Reference Research (2025–2026)

### 2.1 Reference Board

> **Honesty Note:** Every URL below appeared directly in live 2025–2026 web search results and was verified via HTTP redirect resolution. Dribbble tag/search pages (`#17–#20`) are image-first galleries where individual shot internals are not machine-readable; only verifiable gallery-level conventions and descriptions are cited.

| # | Title / Creator | URL | Source | Material(s) | Exact Pattern to Borrow | Where It Applies in This Site |
|---|---|---|---|---|---|---|
| 1 | **Apple HIG — Materials (Liquid Glass)** | https://developer.apple.com/design/human-interface-guidelines/materials | Apple Developer | Liquid Glass, Glassmorphism | Strict separation of *functional floating layer* vs *content layer*; never apply glass to reading bodies or stack glass-on-glass; auto-adapt to Reduce Transparency & Increase Contrast. | Global Material Role Map; Hero Optical Lens & Floating Layers |
| 2 | **Liquid Glass in the Browser: Refraction with CSS and SVG** (Chris Feijoo) | https://kube.io/blog/liquid-glass-css-svg/ | kube.io | Liquid Glass | Convex squircle/radial normal-map displacement via SVG `<feDisplacementMap>` + `backdrop-filter: url(#id)` (Chromium) layered with directional specular rim highlight. | Hero Attention Optical Lens (`<LiquidGlass>`) & Hero Primary CTA |
| 3 | **Material 3 Expressive — How Motion Works** | https://m3.material.io/styles/motion/overview/how-it-works | Google Material 3 | Motion Physics (Springs) | Split springs into **Spatial** (may overshoot for geometry/layout) vs **Effects** (critically damped, zero overshoot for opacity/color); velocity-responsive squash-and-stretch on playful controls. | Motion tokens (`--spring-*`), Clay bounce, `⌘K` open |
| 4 | **Fluent 2 — Materials (Acrylic & Mica)** | https://fluent2.microsoft.design/material | Microsoft Design | Glassmorphism, Flat/Mica | Reserve real-time blur (**Acrylic**) strictly for transient, light-dismiss overlays (flyouts, palettes, toasts); keep long-lived surfaces opaque (**Flat/Matte**) for performance and calm. | `#command-palette`, `#toast`, sticky nav vs matte body |
| 5 | **Linear UI Refresh — "A calmer interface for a product in motion" (Mar 2026)** | https://linear.app/changelog/2026-03-12-ui-refresh | Linear | Flat / Minimalism | "Structure should be felt, not seen": warm neutral grays over cold blue-grays, softer structural hairlines, reduced icon/chrome noise so content hierarchy breathes. | Base Paper/Ink warm neutrals, 85%+ flat content surfaces |
| 6 | **Behind the Latest Design Refresh** | https://linear.app/now/behind-the-latest-design-refresh | Linear | Flat / Minimalism | Compact navigation chrome and restrained divider contrast that maintain high information density without cognitive fatigue. | Sticky header, Case Study overview & prose rail |
| 7 | **Cyd Stumpel — Portfolio 2025** (SOTD) | https://www.awwwards.com/sites/cyd-stumpel-portfolio-2025 | Awwwards | Flat / View Transitions | Native multi-page CSS View Transitions bridging index cards into detail views without SPA router bloat. | Work row → Case study preview transition (`continuity.ts`) |
| 8 | **Henri Heymans '25** (SOTD) | https://www.awwwards.com/sites/henri-heymans-25 | Awwwards | Flat / Minimalism | Restrained editorial pacing, generous negative space, and surgical motion reserved for primary interaction targets. | Home vertical rhythm & section reveals |
| 9 | **Portfolio 2025 — Rauno Freiberg** (HM) | https://www.awwwards.com/sites/portfolio-2025 | Awwwards | Flat, Tactile Micro-UI | Craft-driven interaction design: crisp hero typographic reveal, tactile command controls, and optical micro-details that reward inspection without cluttering the page. | Hero text mask, `⌘K` palette, Attention optical lens |
| 10 | **7 Practical Animation Tips** (Emil Kowalski) | https://emilkowal.ski/ui/7-practical-animation-tips | emilkowal.ski | Tactile Micro-Motion | `scale(0.97)` on `:active` press at `160ms ease-out` for immediate physical feedback without text distortion; purposeful, interruptible transitions. | Global button/control `:active` press physics |
| 11 | **Neobrutalism: Definition and Best Practices** (Hayat Sheikh) | https://www.nngroup.com/articles/neobrutalism/ | Nielsen Norman Group | Neubrutalism | Treat Neubrutalism as a controlled accent/theme layer over conventional UX patterns; surround hard borders/offset shadows with ample whitespace to prevent fatigue and contrast failures. | `#lab-log` quarantined cards, project index badges, stack tags |
| 12 | **How to Create Claymorphism Using CSS** (Michal Malewicz) | https://hype4.academy/articles/coding/how-to-create-claymorphism-using-css | Hype4 Academy | Claymorphism | 3-layer shadow stack (1 soft outer lift shadow + top-left inner light rim + bottom-right inner volume shade) paired with large rounded corners (`24–32px`) and luminous warm fills. | 404 illustrative card, `⌘K` empty state, About skill medallions |
| 13 | **The Contrast Problem (Neumorphism & WCAG 1.4.11)** | https://neumoui.com/the-contrast-problem.html | NeumoUI | Neumorphism | Soft dual drop shadows fail WCAG 1.4.11 ("Drop Shadow Trap"); fix by pairing recessed/extruded shadows with a crisp `≥3:1` structural border and explicit non-shadow focus/active states. | Theme switch, `⌘K` keycaps, Attention highlight toggle |
| 14 | **Understanding SC 1.4.11: Non-text Contrast** | https://www.w3.org/WAI/WCAG21/Understanding/non-text-contrast.html | W3C WAI | Accessibility (All) | UI component boundaries and active/focused states must independently maintain ≥3:1 contrast against adjacent colors without relying on diffuse shadows. | All control borders, focus rings, toggles, inputs |
| 15 | **Glassmorphism Meets Accessibility** | https://axesslab.com/glassmorphism-meets-accessibility-can-frosted-glass-be-inclusive/ | Axess Lab | Glassmorphism | Guarantee legibility over worst-case white/black backdrops via high-opacity tinted backplates (`≥84–88%`), crisp `1px` edge strokes, and solid fallbacks. | Frosted & Liquid Glass token opacity floors and Colophon proofs |
| 16 | **Cross-Document View Transitions (`pageswap`/`pagereveal`)** | https://developer.chrome.com/docs/web-platform/view-transitions/cross-document | Chrome for Developers | Native MPA Motion | Just-in-time `view-transition-name` assignment on `pageswap`/`pagereveal` with `finished` cleanup so bfcache stays clean and zero SPA JS is needed. | Project preview → Case study hero transition (`continuity.ts`) |
| 17 | **CSS `prefers-reduced-transparency` + `linear()` Spring Easing** | https://developer.chrome.com/blog/css-prefers-reduced-transparency · https://www.joshwcomeau.com/animation/linear-timing-function/ · https://linear-easing-generator.netlify.app/ | Chrome Dev / Josh Comeau / Jake Archibald | Accessibility & CSS Springs | Native compositor-thread `linear()` springs for overshoot/bounce without JS loops; `@media (prefers-reduced-transparency: reduce)` solid override (plus high default opacity for Safari/Firefox). | `spring-css.ts` curves + Glass/Liquid preference fallbacks |
| 18 | **Dribbble — Liquid Glass & Glassmorphism Galleries** *(image-only tag indexes)* | https://dribbble.com/tags/liquid-glass · https://dribbble.com/tags/glassmorphism | Dribbble | Liquid Glass, Glassmorphism | Verifiable gallery conventions: pill/capsule framing, crisp `1px` specular top-rim highlight, and luminous edge contrast separating translucent pills from structured backdrops. | Hero CTA capsule & floating hover metadata chips |
| 19 | **Dribbble — Neubrutalism & Claymorphism Galleries** *(image-only tag indexes)* | https://dribbble.com/search/neubrutalism · https://dribbble.com/tags/claymorphism | Dribbble | Neubrutalism, Claymorphism | Verifiable gallery conventions: zero-blur offset shadows (`3–4px`) with `2px` ink borders for stamps/cards; puffed high-radius pill/squircle silhouettes for friendly illustrative badges. | `#lab-log` cards, stack tags, 404 & About skill badges |
| 20 | **Godly.website / Refs.Gallery / Awwwards Portfolios** *(curated galleries)* | https://godly.design/websites/ · https://refs.gallery/category/minimal · https://www.awwwards.com/websites/portfolio/ | Godly / Refs / Awwwards | Flat / Editorial Serif | Editorial serif (`Instrument Serif`) + monospace (`JetBrains Mono`) on warm parchment/charcoal bases; content-first case studies with architectural diagrams and micro-interactions over heavy 3D. | Preserving & elevating *The Lab Notebook* editorial core |

### 2.2 Trend Synthesis

1. **Flat warm minimalism owns 80–90% of the canvas** (`[#5, #6, #8, #20]`): In 2025–2026, top-tier engineering portfolios and tools (Linear's March 2026 refresh, Awwwards SOTD dev sites) use warm paper/charcoal neutrals and quiet structural grids so typography and case-study depth carry primary meaning.
2. **Glassmorphism 2.0 is strictly transient & functional** (`[#1, #4, #15]`): Both Apple HIG and Fluent 2 forbid glass inside reading content. Frosted glass is used exclusively for floating, temporary, or sticky chrome (nav after scroll, `⌘K` palette, toasts, floating chips) backed by `84–88%` tint opacity so worst-case contrast never dips below WCAG AA.
3. **Liquid Glass is a surgical, progressive-enhancement lens—not a theme** (`[#1, #2, #18]`): Post-2025 backlash against low-contrast Liquid Glass betas proved that optical refraction (`feDisplacementMap` via `backdrop-filter: url()`) only works when confined to 1–2 small focal elements over rich geometry, strictly gated behind Chromium `@supports`, and paired with a clean 3-tier fallback chain (`Liquid → Frosted → Solid`).
4. **Neumorphism survives only as high-contrast micro-controls** (`[#13, #14]`): Full neumorphic cards fail WCAG 1.4.11. Its 2026 niche is tactile small controls (keycaps, toggle tracks, segmented switches) reinforced with an explicit `≥3:1` `1px` border, non-shadow color/icon state changes, and a visible `:focus-visible` ring.
5. **Claymorphism works for human/empty-state warmth when color-saturated** (`[#12, #19]`): Desaturated gray clay looks muddy—especially in dark mode. Warm, saturated terracotta/stone clay with `24–32px` radii and 3-layer hue-tinted shadows creates unmistakable delight on 404s, empty search states, and small skill medallions without polluting technical case studies.
6. **Neubrutalism demands strict quarantine** (`[#11, #19]`): NN/g emphasizes that hard borders and zero-blur offset shadows rapidly cause fatigue if unchecked. Confining them to index numbers, stack tags, and ONE experimental section (`#lab-log`) turns raw energy into an intentional "lab stamp" signal.
7. **Spring physics are split by role and compiled to CSS `linear()`** (`[#3, #10, #17]`): Following M3 Expressive and Emil Kowalski, spatial geometry uses snappy/overshoot `linear()` springs on the compositor thread, while opacity/color transitions stay strictly non-overshooting `ease-out`.
8. **Native platform motion replaces heavy JS runtimes** (`[#7, #16, #17]`): Cross-document View Transitions (`pageswap`/`pagereveal`) and CSS `animation-timeline: view()` deliver Awwwards-grade continuity on static Astro HTML with `<10 KB gz` JS.

### 2.3 Anti-Patterns & Mitigations

| Anti-Pattern | Why It Looks Cheap / Breaks UX | How This Spec Prevents It |
|---|---|---|
| **1. Glass-on-Glass Stacking** | Muddy contrast, double GPU blur passes, broken depth hierarchy (`[#1]`). | Hard rule: max 3 `backdrop-filter` elements in viewport; modals/chips never render glass children inside glass parents. |
| **2. Raw Low-Alpha Glass (`rgba(..., 0.1–0.3)`)** | Text contrast collapses to `1.5:1` over light/dark scrolling content (`[#15]`). | Minimum `88%` opacity on Frosted Glass and `84%` on Liquid Glass (with `90–92%` on Liquid CTA), mathematically verified `≥5.0:1` over `#000` and `#fff`. |
| **3. Shadow-Only Neumorphic States** | Fails WCAG 1.4.11 & 2.4.7; invisible in `forced-colors` and low-vision displays (`[#13, #14]`). | Every `<NeuControl>` carries a `1px solid var(--control-line)` border (`≥4.4:1`), color/icon active indicator (`≥5.2:1`), and `2px solid var(--accent)` focus outline. |
| **4. Muddy / Gray Clay in Dark Mode** | White inset highlights on dark gray turn chalky and dated (`[#12]`). | Dark-mode clay uses warm deep terracotta (`#3d2219` / `#592c1e`) with low-opacity warm peach top speculars (`rgba(255, 200, 178, 0.16)`) and obsidian bottom shade. |
| **5. Neubrutalism Creep ("Everything Shouts")** | Clashing neon fills and thick black boxes everywhere destroy reading calm (`[#11]`). | No neon colors; Neubrutalism uses the existing Paper/Ink/Vermilion palette and is strictly forbidden outside `#lab-log` cards, project index badges, and stack tags. |
| **6. Un-gated `backdrop-filter: url()` or Giant Blurred Regions** | Breaks rendering in Safari/Firefox (`[#2]`) and drops FPS below 30 on mobile CPUs (`4×` throttle). | `backdrop-filter: url(#liquid-lens)` is gated inside `@supports (backdrop-filter: url(#liquid-lens))` + `@media (pointer: fine)` and capped to two tiny elements (`≤11,000 px²` each). |
| **7. Compound Filters on `<dialog>` Open (`blur()` + `backdrop-filter` + aurora)** | Directly caused this repo's `520–560ms` INP failure (`phase45-timings.log`). | Permanently remove `.command[open]::before` blur filter and `.palette-aurora`; animate `#command-palette` with pure `transform` + `opacity` over a single lightweight `blur(14px)` layer. |

---

## 3. Design Direction

### 3.1 Concept: *Tactile Monograph*

**Tactile Monograph** evolves *The Lab Notebook* into an instrument-grade editorial portfolio where **86% of the surface stays calm, warm matte paper (or obsidian ink)** and every physical material earns its presence as a functional signal. Editorial typography (`Instrument Serif` + `Inter` + `JetBrains Mono`) and Swiss hairline grids anchor long-form thinking and case studies, while **frosted glass** lifts transient layers, **one surgical liquid-glass optical lens** lets visitors refract and inspect the hero Attention Map like a physical loupe, **crisp neumorphic keycaps and switches** reward micro-control touches, **warm terracotta clay** softens human/empty-state moments, and **ink-stamped neubrutalism** marks raw experiments and metadata tags. The feeling is calm precision punctuated by unmistakable, physics-accurate tactile craft—a printed technical monograph equipped with real glass lenses, mechanical switches, and rubber-stamped lab notes.

### 3.2 Alternatives Considered & Recommendation

1. **Option A — *Spatial Glass Studio* (Glass-First Bento):** Heavy translucent bento grid on Home with animated gradient mesh backgrounds, glass project cards, and liquid glass nav/CTAs throughout. *Rejected:* Violates the 80–90% flat base rule, destroys *The Lab Notebook*'s editorial credibility, risks Safari/mobile GPU jank, and reads as a generic Dribbble template rather than an Awwwards engineering portfolio.
2. **Option B — *Editorial Brutal Zine* (Brutalism-Led):** Stark monochrome paper with `2px` black borders on all project rows, oversized grotesque type, and clay stickers on hero/about, with glass limited to a sticky bar. *Rejected:* Creates visual fatigue during technical case-study reading (`[#11]`), loses the warmth and restraint suited to an AI/frontend researcher, and under-utilizes optical glass precision.
3. **Final Recommendation — *Tactile Monograph* (Selected):** Preserves the strongest asset already in the codebase (warm Paper/Ink editorial monograph + `Instrument Serif` + vermilion accent), solves the measured `520ms` INP regression, and assigns all six materials strict, non-overlapping semantic jobs so every shift in surface texture immediately communicates *what an element does*.

### 3.3 Material Role Map

| Material | Role / Meaning in This UI | Allowed Components (Exact) | Forbidden Uses | Max Instances / View | Light Theme Recipe (`Paper`) | Dark Theme Recipe (`Ink`) | Fallbacks |
|---|---|---|---|---|---|---|---|
| **Flat / Minimalism** *(Base ~86%)* | Content, reading, structure, long-lived surfaces. Communicates calm authority and hierarchy via grid, spacing, and type. | `body`, Hero copy, Work rows, Case-study overview & MDX prose, `Architecture.astro` canvas & disclosures, `ProjectEvidence.astro`, Approach cards, Timeline, About narrative & portrait, `Contact.astro` form, Colophon tables, Footer. | Never fake 3D depth with heavy drop shadows on body prose; never compete with floating overlays. | Unlimited (base layer) | Canvas `#f4f1ea` + 2% subtle `paper-grain.svg`; Surface-1 `#ece8df`; Surface-2 `#e3ddd1`; Raised `#faf8f4`; `1px` rule `#d8d2c5`. | Canvas `#0f0f0d` + 2% subtle grain; Surface-1 `#171714`; Surface-2 `#201f1b`; Raised `#1b1a17`; `1px` rule `#2c2b26`. | `prefers-reduced-transparency`: drop grain SVG. `forced-colors`: `Canvas` / `CanvasText` / `GrayText`. |
| **Glassmorphism (Frosted)** *(Transient ~7%)* | Temporary, floating, or sticky utility layers sitting *above* content. Communicates elevation and dismissibility. | 1. Scrolled sticky header (`.site-header[data-scrolled]`)<br>2. Command Palette (`#command-palette`)<br>3. Copy/Status Toast (`#toast`)<br>4. Project Preview hover metadata chip (`.preview-chip`) | Never on page backgrounds, body text containers, form inputs, case-study cards, or nested inside another glass surface. | **3 simultaneous** `backdrop-filter` layers max (typically 1–2 active: header + toast, or header + palette). | `color-mix(in srgb, #f8f5ef 88%, transparent)`; `backdrop-filter: blur(14px) saturate(145%)`; `1px solid #6b665c`; `inset 0 1px 0 #fffdf8` + `--elevation-3`; radius `12px` (palette/toast) / `8px` (chip) / `0` (sticky bar). | `color-mix(in srgb, #191816 88%, transparent)`; `backdrop-filter: blur(14px) saturate(155%)`; `1px solid #8f8a7f`; `inset 0 1px 0 rgba(255,250,242,.14)` + `--elevation-3`. | `@supports not (backdrop-filter)` or `prefers-reduced-transparency: reduce` → solid `#f8f5ef` / `#191816`, `backdrop-filter: none`. `prefers-contrast: more` → solid + `2px` border. `forced-colors` → `Canvas` + `1px solid CanvasText`. |
| **Liquid Glass** *(Focal ~1.5%)* | Optical inspection & primary focal invitation. Communicates live light-bending craft and high-value interactivity. | 1. **Hero Attention Optical Lens** (`<LiquidGlass variant="lens">` in `Attention.astro`) — Signature Moment<br>2. **Hero Primary CTA Capsule** (`Selected work ↓`, `<LiquidGlass variant="cta">` on Home only) | Never in nav lists, prose, secondary buttons, forms, mobile touch viewports, or >2 elements on any page. | **2 max on Home** (0 on other pages). Only 1 refracts dynamically on hover at any instant. | **Lens:** `rgba(248,245,239,.26)` center + SVG `feDisplacementMap` rim + cursor-tracked specular radial highlight + `1px` crisp rim.<br>**CTA:** `color-mix(in srgb, #9e2b1c 90%, transparent)` + `backdrop-filter: url(#liquid-cta) blur(4px) saturate(160%)` + cursor specular glint + `9999px` pill radius. | **Lens:** `rgba(25,24,22,.30)` center + SVG `feDisplacementMap` rim + warm ivory specular glint.<br>**CTA:** `color-mix(in srgb, #ff765f 92%, transparent)` + `backdrop-filter: url(#liquid-cta) blur(4px) saturate(160%)` + `#0f0f0d` text + `9999px` pill radius. | **3-tier chain:**<br>1. Chromium + `pointer: fine` → SVG `feDisplacementMap` + specular<br>2. Safari/Firefox/Touch → Frosted glass (`blur(10px) saturate(150%)`) + static bevel gradient<br>3. `prefers-reduced-transparency` / `@supports not` → Solid `--accent` (CTA) / crisp ring reticle without blur (Lens). |
| **Neumorphism** *(Micro-controls ~1.5%)* | Physical, pressable instrument controls that toggle state or represent hardware keys. | 1. **Theme Switch** (`.theme-toggle` pill track + tactile thumb)<br>2. **Keyboard Keycaps** (`<kbd>` in `⌘K` header trigger & palette footer `↑ ↓ ↵ Esc`)<br>3. **Attention Highlight Toggle** (tactile pill switch in `Attention.astro`) | Never on cards, containers, inputs, navigation links, or without a `≥3:1` structural border and non-shadow state cue. | **4 max per view** (header switch + `⌘K` keycap + attention switch; palette footer hints when modal open). | Track `#e7e2d7`, thumb/cap `#faf8f4`; `1px solid #6b665c` (`≥4.4:1`); soft top-left `#fffdf8` highlight + bottom-right `rgba(69,54,38,.18)` shade; active state fills track/icon with `#a83121`; radius `10px` (pill track `9999px`, keycap `6px`). | Track `#1c1b18`, thumb/cap `#2b2925`; `1px solid #8f8a7f` (`≥5.0:1`); subtle top-left `rgba(255,248,238,.09)` highlight + bottom-right `rgba(0,0,0,.55)` shade; active state fills track/icon with `#ff765f`. | `prefers-contrast: more` → remove soft inner/outer shadows, enforce `2px solid var(--text)` border. `forced-colors` → `ButtonFace` / `ButtonText` / `Highlight` on active. |
| **Claymorphism** *(Warmth ~1%)* | Friendly, human, low-stakes illustrative or zero-state moments. Softens dead ends and categorizes personal tools. | 1. **404 Page Illustrative Card** (`<ClayCard variant="empty">` in `404.astro`)<br>2. **Command Palette Empty State** (`.command-empty` in `CommandPalette.astro`)<br>3. **About "Tools I Use" Category Badges** (3 molded icon badges in `about.astro`) | Never on Work rows, Case studies, Hero, Contact form, Header, or Footer. Never desaturated gray. | **1 on 404**, **1 in `⌘K`** (only when 0 results), **3 on About**, **0 on Home/Case Study**. | Saturated warm terracotta clay `#f3d1c2` (accent `#e2a891`), `#161513` text (`12.78:1`); radius `28px` (cards) / `18px` (badges); 3-layer shadow: outer `0 18px 34px -12px rgba(135,36,23,.24)`, top inset `inset 0 6px 12px rgba(255,250,244,.75)`, bottom inset `inset 0 -8px 14px rgba(135,36,23,.20)`. | Saturated deep burnt clay `#3d2219` (accent `#592c1e`), `#ece9e1` text (`12.01:1`); radius `28px` / `18px`; 3-layer shadow: outer `0 18px 34px -12px rgba(0,0,0,.58)`, top inset `inset 0 5px 10px rgba(255,212,194,.16)`, bottom inset `inset 0 -8px 14px rgba(0,0,0,.45)`. | `prefers-reduced-motion`: disable squash-bounce spring. `prefers-contrast: more`: add `2px solid var(--text)`, flatten inner shadows. `forced-colors`: `Canvas` + `2px solid CanvasText`. |
| **Neubrutalism** *(Controlled Accent ~3%)* | High-signal index stamps, technical metadata tags, and raw experimental notes. Communicates "shipped artifact / lab experiment." | 1. **Project Index Badges** (`01`, `02`, `03` on Home & Case Study header)<br>2. **Stack & Domain Tags** (`<BrutalTag>` on Work rows & Case Study overview, max 5/row)<br>3. **The Lab Section Cards** (`#lab-log` 4 cards on Home — strictly ONE section) | Never in Hero, Case Study prose, Approach, Timeline, About bio, Contact form, Header, or Modals. No neon colors. | **1 section** (`#lab-log`, 4 cards) + **3 index badges** + **≤5 tags/project**. | Surface `#f8e6dd` (Lab cards) / `#faf8f4` (tags); `2px solid #161513` border; zero-blur hard shadow `4px 4px 0 #161513` (cards) / `2px 2px 0 #161513` (tags/badges); radius `2px`; active press translates into shadow (`+3px, +3px`). | Surface `#271914` (Lab cards) / `#171714` (tags); `2px solid #ece9e1` border; zero-blur hard shadow `4px 4px 0 #ff765f` (cards) / `2px 2px 0 #ff765f` (tags/badges); radius `2px`. | `prefers-reduced-motion`: no hover translate/shadow expansion (color highlight only). `forced-colors`: `1px solid CanvasText`, `box-shadow: none`. |

### 3.4 Design Tokens (Light + Dark, Contrast-Verified)

#### Verified Contrast Audit Table (All Pairs ≥ WCAG 2.2 AA)

| Foreground / Background Pair | Paper (Light) Ratio | Ink (Dark) Ratio | WCAG 2.2 AA Target | Status |
|---|---:|---:|---:|---|
| `--text-primary` on `--bg-canvas` / `--surface-1` / `--surface-2` | `16.18` / `14.92` / `13.49:1` | `15.82` / `14.81` / `13.59:1` | ≥ 4.5:1 | Pass |
| `--text-secondary` on `--bg-canvas` / `--surface-1` / `--surface-2` | `8.99` / `8.30` / `7.50:1` | `10.58` / `9.91` / `9.10:1` | ≥ 4.5:1 | Pass |
| `--text-muted` on `--bg-canvas` / `--surface-1` / `--surface-2` | `5.72` / `5.28` / `4.77:1` | `6.43` / `6.02` / `5.53:1` | ≥ 4.5:1 | Pass |
| `--accent` on `--bg-canvas` / `--surface-1` / `--surface-2` | `5.96` / `5.49` / `4.97:1` | `7.32` / `6.85` / `6.29:1` | ≥ 4.5:1 | Pass |
| `--on-accent` on `--accent` / `--accent-hover` | `6.33` / `8.63:1` | `7.32` / `8.96:1` | ≥ 4.5:1 | Pass |
| `--control-line` on `--bg-canvas` / `--surface-1` / `--surface-2` | `5.06` / `4.67` / `4.22:1` | `5.58` / `5.23` / `4.80:1` | ≥ 3.0:1 | Pass |
| `--status-success` / `--status-error` on `--bg-canvas` | `6.38` / `7.13:1` | `10.41` / `8.64:1` | ≥ 4.5:1 | Pass |
| **Frosted Glass (88%) worst-case over `#000`/`#fff`/accent:** `--text-primary` / `--glass-muted` / `--glass-accent` / `--glass-control` | `12.80` / `5.44` / `6.13` / `4.00:1` | `10.25` / `5.25` / `5.73` / `3.62:1` | ≥ 4.5:1 (3.0:1 UI) | Pass |
| **Liquid Glass (84%) worst-case over `#000`/`#fff`/accent:** `--text-primary` / `--glass-accent` / `--glass-control` | `11.60` / `5.55` / `3.63:1` | `8.94` / `5.00` / `3.16:1` | ≥ 4.5:1 (3.0:1 UI) | Pass |
| **Liquid Glass CTA (90% / 92%) worst-case:** `--on-accent` on `--liquid-cta-bg` | `5.75:1` | `6.27:1` | ≥ 4.5:1 | Pass |
| **Neumorphism:** `--text-primary` on `--neu-track` / `--neu-border` vs `--bg-canvas` & `--neu-track` / `--accent` on `--neu-track` | `14.13` / `5.06` / `4.42` / `5.20:1` | `14.20` / `5.58` / `5.01` / `6.57:1` | ≥ 4.5:1 (3.0:1 UI) | Pass |
| **Claymorphism:** `--clay-text` on `--clay-bg` / `--clay-bg-accent` | `12.78` / `8.90:1` | `12.01` / `9.60:1` | ≥ 4.5:1 | Pass |
| **Neubrutalism:** `--text-primary` on `--brutal-bg` / `--brutal-tag-bg` / `--brutal-border` vs `--bg-canvas` | `15.08` / `17.20` / `16.18:1` | `14.01` / `14.81` / `15.82:1` | ≥ 4.5:1 (3.0:1 UI) | Pass |

#### Typography Sources & Licenses

| Role | Family | Source Package | License | Weights / Axes |
|---|---|---|---|---|
| Display | `Instrument Serif` | `@fontsource/instrument-serif` (`5.3.0`, self-hosted WOFF2) | SIL OFL 1.1 | `400` normal & italic |
| Body & UI | `Inter` (Variable) | `@fontsource-variable/inter` (`5.3.0`, self-hosted WOFF2) | SIL OFL 1.1 | `wght` axis `100–900` (used: `400`, `500`, `550`, `600`, `650`), `font-variant-numeric: tabular-nums` |
| Monospace / Labels | `JetBrains Mono` | `@fontsource/jetbrains-mono` (`5.3.0`, self-hosted WOFF2) | SIL OFL 1.1 | `400` normal |

#### Ready-to-Paste Design Tokens (`src/styles/tokens.css`)

```css
/* ==========================================================================
   TACTILE MONOGRAPH — DESIGN TOKENS (src/styles/tokens.css)
   Light theme: Paper (default) | Dark theme: Ink
   ========================================================================== */

@font-face {
  font-family: 'Instrument Serif';
  src: url('@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'Instrument Serif';
  src: url('@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2') format('woff2');
  font-weight: 400;
  font-style: italic;
  font-display: swap;
}
@font-face {
  font-family: 'Inter';
  src: url('@fontsource-variable/inter/files/inter-latin-wght-normal.woff2') format('woff2');
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: 'JetBrains Mono';
  src: url('@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

:root {
  /* --- Typography --- */
  --font-display: 'Instrument Serif', Georgia, 'Times New Roman', serif;
  --font-body: 'Inter', system-ui, -apple-system, sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;

  --type-micro: 0.75rem;                                    /* 12px */
  --type-label: 0.8125rem;                                  /* 13px */
  --type-small: 0.9375rem;                                  /* 15px */
  --type-body: clamp(1.0625rem, 1.025rem + 0.17vw, 1.125rem); /* 17–18px */
  --type-lead: clamp(1.25rem, 1.135rem + 0.55vw, 1.5rem);     /* 20–24px */
  --type-subhead: clamp(1.625rem, 1.35rem + 1.18vw, 2rem);    /* 26–32px */
  --type-title: clamp(2.125rem, 1.55rem + 2.25vw, 2.875rem);  /* 34–46px */
  --type-section: clamp(2.75rem, 1.85rem + 3vw, 4rem);        /* 44–64px */
  --type-page: clamp(3.35rem, 2.25rem + 4.8vw, 5.25rem);      /* 54–84px */
  --type-hero: clamp(3.5rem, 2.15rem + 5.8vw, 7rem);          /* 56–112px */

  --weight-regular: 400;
  --weight-medium: 500;
  --weight-label: 550;
  --weight-semibold: 600;
  --weight-strong: 650;

  --line-display: 1.02;
  --line-heading: 1.12;
  --line-ui: 1.3;
  --line-body: 1.62;

  --tracking-display: -0.025em;
  --tracking-heading: -0.015em;
  --tracking-body: -0.005em;
  --tracking-label: 0.08em;

  /* --- Spacing & Layout --- */
  --space-2: 0.125rem;  /* 2px */
  --space-4: 0.25rem;   /* 4px */
  --space-8: 0.5rem;    /* 8px */
  --space-12: 0.75rem;  /* 12px */
  --space-16: 1rem;     /* 16px */
  --space-20: 1.25rem;  /* 20px */
  --space-24: 1.5rem;   /* 24px */
  --space-32: 2rem;     /* 32px */
  --space-48: 3rem;     /* 48px */
  --space-64: 4rem;     /* 64px */
  --space-96: 6rem;     /* 96px */
  --space-128: 8rem;    /* 128px */
  --space-160: 10rem;   /* 160px */

  --page-width: 75rem;  /* 1200px */
  --text-width: 68ch;
  --gutter: clamp(var(--space-16), 4vw, var(--space-64));
  --header-height: 4.25rem;
  --target: 2.75rem;    /* 44px WCAG 2.2 touch target */

  /* --- Per-Material Radii & Borders --- */
  --radius-flat: 0.375rem;     /* 6px: calm editorial containers */
  --radius-glass: 0.875rem;    /* 14px: frosted floating overlays */
  --radius-glass-sm: 0.5rem;   /* 8px: frosted hover metadata chip */
  --radius-liquid: 9999px;     /* Pill / circular optical lens */
  --radius-neu: 0.625rem;      /* 10px: tactile switches */
  --radius-neu-key: 0.375rem;  /* 6px: hardware keycaps */
  --radius-clay: 1.75rem;      /* 28px: puffed illustrative cards */
  --radius-clay-sm: 1.125rem;  /* 18px: skill medallions */
  --radius-brutal: 0.125rem;   /* 2px: crisp ink-stamped corners */

  --border-hairline: 1px;
  --border-brutal: 2px;
  --focus-width: 2px;
  --focus-offset: 3px;

  /* --- Z-Index Scale --- */
  --z-base: 0;
  --z-raised: 10;
  --z-lens: 20;
  --z-sticky: 40;
  --z-dropdown: 50;
  --z-toast: 70;
  --z-modal: 80;
  --z-skip: 100;

  /* --- Motion Tokens --- */
  --dur-instant: 100ms;
  --dur-fast: 160ms;
  --dur-base: 240ms;
  --dur-slow: 420ms;
  --dur-scene: 700ms;
  --dur-clay: 820ms;
  --motion-stagger: 60ms;
  --motion-lift: 2px;
  --motion-reveal: 12px;
  --motion-press: 0.97;

  /* Cubic-bezier fallbacks (effects & non-linear() browsers) */
  --ease-out: cubic-bezier(0.2, 0, 0, 1);
  --ease-in-out: cubic-bezier(0.65, 0, 0.35, 1);
  --ease-emphasized: cubic-bezier(0.3, 0, 0.15, 1.12);

  /* Physics-sampled CSS linear() springs (generated via motion-dom 15.0.1) */
  /* JS mirrors in src/scripts/motion-tokens.ts:
     snappy: { stiffness: 500, damping: 35, mass: 1 }
     smooth: { stiffness: 220, damping: 28, mass: 1 }
     soft:   { stiffness: 120, damping: 20, mass: 1.2 }
     bouncy: { stiffness: 350, damping: 14, mass: 1 }
     press:  { stiffness: 700, damping: 30, mass: 0.6 }
     clay:   { stiffness: 420, damping: 11, mass: 1 }
     lens:   { stiffness: 260, damping: 24, mass: 0.8 } */
  --spring-snappy: var(--ease-out);
  --spring-smooth: var(--ease-out);
  --spring-soft: var(--ease-out);
  --spring-bouncy: var(--ease-emphasized);
  --spring-press: var(--ease-out);
  --spring-clay: var(--ease-emphasized);
  --spring-lens: var(--ease-out);

  /* --- Raw Palette Primitives --- */
  --vermilion-500: #e5482d;

  --paper-canvas: #f4f1ea;
  --paper-surface-1: #ece8df;
  --paper-surface-2: #e3ddd1;
  --paper-raised: #faf8f4;
  --paper-text: #161513;
  --paper-text-2: #45413a;
  --paper-muted: #625e56;
  --paper-rule: #d8d2c5;
  --paper-control: #6b665c;
  --paper-accent: #a83121;
  --paper-accent-hover: #872417;
  --paper-on-accent: #faf8f4;
  --paper-success: #266335;
  --paper-error: #9b1f1f;

  --ink-canvas: #0f0f0d;
  --ink-surface-1: #171714;
  --ink-surface-2: #201f1b;
  --ink-raised: #1b1a17;
  --ink-text: #ece9e1;
  --ink-text-2: #c5c0b5;
  --ink-muted: #9a958a;
  --ink-rule: #2c2b26;
  --ink-control: #8f8a7f;
  --ink-accent: #ff765f;
  --ink-accent-hover: #ff9482;
  --ink-on-accent: #0f0f0d;
  --ink-success: #7dd18f;
  --ink-error: #ff8e84;
}

@supports (transition-timing-function: linear(0, 1)) {
  :root {
    --spring-snappy: linear(0, 0.031, 0.108, 0.211, 0.325, 0.439, 0.547, 0.644, 0.729, 0.8, 0.859, 0.906, 0.942, 0.969, 0.989, 1.002, 1.011, 1.016, 1.019, 1.019, 1);
    --spring-smooth: linear(0, 0.04, 0.132, 0.246, 0.365, 0.477, 0.577, 0.663, 0.736, 0.795, 0.843, 0.881, 0.911, 0.934, 0.952, 0.965, 0.975, 0.982, 0.988, 0.991, 1);
    --spring-soft: linear(0, 0.05, 0.166, 0.307, 0.449, 0.579, 0.69, 0.781, 0.852, 0.905, 0.943, 0.97, 0.987, 0.998, 1.005, 1.008, 1.009, 1.009, 1.008, 1.006, 1);
    --spring-bouncy: linear(0, 0.177, 0.555, 0.932, 1.185, 1.28, 1.246, 1.145, 1.036, 0.957, 0.923, 0.927, 0.954, 0.985, 1.009, 1.021, 1.021, 1.015, 1.006, 0.998, 1);
    --spring-press: linear(0, 0.033, 0.114, 0.222, 0.342, 0.463, 0.577, 0.679, 0.767, 0.841, 0.9, 0.945, 0.979, 1.003, 1.019, 1.029, 1.033, 1.034, 1.033, 1.03, 1);
    --spring-clay: linear(0, 0.288, 0.853, 1.292, 1.415, 1.271, 1.034, 0.865, 0.83, 0.898, 0.997, 1.061, 1.069, 1.038, 0.997, 0.973, 0.972, 0.986, 1.003, 1.012, 1);
    --spring-lens: linear(0, 0.058, 0.188, 0.342, 0.494, 0.628, 0.738, 0.824, 0.889, 0.935, 0.966, 0.986, 0.999, 1.005, 1.008, 1.009, 1.008, 1.007, 1.006, 1.004, 1);
  }
}

/* ==========================================================================
   LIGHT THEME — PAPER (Default)
   ========================================================================== */
:root,
:root[data-theme='paper'] {
  color-scheme: light;

  /* Semantic Colors */
  --bg-canvas: var(--paper-canvas);
  --surface-1: var(--paper-surface-1);
  --surface-2: var(--paper-surface-2);
  --surface-raised: var(--paper-raised);
  --text-primary: var(--paper-text);
  --text-secondary: var(--paper-text-2);
  --text-muted: var(--paper-muted);
  --rule: var(--paper-rule);
  --control-line: var(--paper-control);
  --accent: var(--paper-accent);
  --accent-hover: var(--paper-accent-hover);
  --on-accent: var(--paper-on-accent);
  --status-success: var(--paper-success);
  --status-error: var(--paper-error);

  /* Hue-Tinted Elevation Scale (warm umber, never pure black) */
  --shadow-hue: 32 30% 18%;
  --elevation-0: none;
  --elevation-1: 0 1px 2px hsl(var(--shadow-hue) / 0.10), 0 2px 6px hsl(var(--shadow-hue) / 0.06);
  --elevation-2: 0 2px 4px hsl(var(--shadow-hue) / 0.11), 0 6px 14px hsl(var(--shadow-hue) / 0.08);
  --elevation-3: 0 3px 8px hsl(var(--shadow-hue) / 0.12), 0 12px 28px hsl(var(--shadow-hue) / 0.10);
  --elevation-4: 0 4px 12px hsl(var(--shadow-hue) / 0.14), 0 20px 44px hsl(var(--shadow-hue) / 0.12);
  --elevation-5: 0 8px 20px hsl(var(--shadow-hue) / 0.16), 0 32px 64px hsl(var(--shadow-hue) / 0.16);

  /* Material: Flat */
  --flat-grain: url('/media/paper-grain.svg');

  /* Material: Frosted Glass */
  --glass-tint: #f8f5ef;
  --glass-alpha: 88%;
  --glass-bg: color-mix(in srgb, var(--glass-tint) var(--glass-alpha), transparent);
  --glass-blur: blur(14px) saturate(145%);
  --glass-border: #6b665c;
  --glass-rim: #fffdf8;
  --glass-muted: #575249;
  --glass-accent: #8c2618;
  --glass-scrim: hsl(36 12% 7% / 0.56);

  /* Material: Liquid Glass */
  --liquid-tint: #f8f5ef;
  --liquid-alpha: 84%;
  --liquid-lens-bg: hsl(40 38% 96% / 0.24);
  --liquid-lens-rim: hsl(42 60% 99% / 0.88);
  --liquid-lens-edge: #6b665c;
  --liquid-cta-tint: #9e2b1c;
  --liquid-cta-alpha: 90%;
  --liquid-cta-bg: color-mix(in srgb, var(--liquid-cta-tint) var(--liquid-cta-alpha), transparent);
  --liquid-cta-specular: hsl(34 100% 96% / 0.42);
  --liquid-cta-shadow: 0 6px 20px -4px hsl(8 72% 32% / 0.34), inset 0 1px 0.5px hsl(34 100% 97% / 0.48), inset 0 -2px 4px hsl(8 72% 18% / 0.36);

  /* Material: Neumorphism */
  --neu-track: #e7e2d7;
  --neu-cap: #faf8f4;
  --neu-border: #6b665c;
  --neu-light: #fffdf8;
  --neu-dark: hsl(32 28% 22% / 0.22);
  --neu-shadow-raised: -2px -2px 5px var(--neu-light), 2px 3px 6px var(--neu-dark), inset 0 1px 0 var(--neu-light);
  --neu-shadow-inset: inset 2px 2px 5px var(--neu-dark), inset -2px -2px 4px var(--neu-light);
  --neu-shadow-pressed: inset 2px 2px 4px var(--neu-dark), inset -1px -1px 3px var(--neu-light);

  /* Material: Claymorphism */
  --clay-bg: #f3d1c2;
  --clay-bg-accent: #e2a891;
  --clay-text: #161513;
  --clay-border: hsl(14 48% 42% / 0.28);
  --clay-shadow: 0 18px 34px -12px hsl(8 70% 30% / 0.24), inset 0 6px 12px hsl(36 100% 98% / 0.78), inset 0 -8px 14px hsl(10 64% 34% / 0.20);
  --clay-shadow-sm: 0 10px 20px -8px hsl(8 70% 30% / 0.22), inset 0 4px 8px hsl(36 100% 98% / 0.72), inset 0 -5px 10px hsl(10 64% 34% / 0.22);

  /* Material: Neubrutalism */
  --brutal-bg: #f8e6dd;
  --brutal-tag-bg: #faf8f4;
  --brutal-border: #161513;
  --brutal-shadow-color: #161513;
  --brutal-shadow-card: 4px 4px 0 0 var(--brutal-shadow-color);
  --brutal-shadow-tag: 2px 2px 0 0 var(--brutal-shadow-color);
  --brutal-shadow-hover: 6px 6px 0 0 var(--brutal-shadow-color);
}

/* ==========================================================================
   DARK THEME — INK (System Preference & Explicit Attribute)
   ========================================================================== */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme]) {
    color-scheme: dark;

    --bg-canvas: var(--ink-canvas);
    --surface-1: var(--ink-surface-1);
    --surface-2: var(--ink-surface-2);
    --surface-raised: var(--ink-raised);
    --text-primary: var(--ink-text);
    --text-secondary: var(--ink-text-2);
    --text-muted: var(--ink-muted);
    --rule: var(--ink-rule);
    --control-line: var(--ink-control);
    --accent: var(--ink-accent);
    --accent-hover: var(--ink-accent-hover);
    --on-accent: var(--ink-on-accent);
    --status-success: var(--ink-success);
    --status-error: var(--ink-error);

    --shadow-hue: 16 32% 4%;
    --elevation-1: 0 1px 2px hsl(var(--shadow-hue) / 0.45), 0 3px 8px hsl(var(--shadow-hue) / 0.30);
    --elevation-2: 0 2px 5px hsl(var(--shadow-hue) / 0.50), 0 8px 18px hsl(var(--shadow-hue) / 0.36);
    --elevation-3: 0 4px 10px hsl(var(--shadow-hue) / 0.56), 0 14px 32px hsl(var(--shadow-hue) / 0.42);
    --elevation-4: 0 6px 16px hsl(var(--shadow-hue) / 0.62), 0 24px 48px hsl(var(--shadow-hue) / 0.48);
    --elevation-5: 0 10px 24px hsl(var(--shadow-hue) / 0.68), 0 36px 72px hsl(var(--shadow-hue) / 0.56);

    --glass-tint: #191816;
    --glass-alpha: 88%;
    --glass-blur: blur(14px) saturate(155%);
    --glass-border: #8f8a7f;
    --glass-rim: hsl(36 40% 94% / 0.14);
    --glass-muted: #ada89d;
    --glass-accent: #ff927f;
    --glass-scrim: hsl(24 16% 3% / 0.72);

    --liquid-tint: #191816;
    --liquid-alpha: 84%;
    --liquid-lens-bg: hsl(30 10% 10% / 0.30);
    --liquid-lens-rim: hsl(28 60% 92% / 0.34);
    --liquid-lens-edge: #8f8a7f;
    --liquid-cta-tint: #ff765f;
    --liquid-cta-alpha: 92%;
    --liquid-cta-bg: color-mix(in srgb, var(--liquid-cta-tint) var(--liquid-cta-alpha), transparent);
    --liquid-cta-specular: hsl(20 100% 96% / 0.45);
    --liquid-cta-shadow: 0 6px 22px -4px hsl(9 90% 56% / 0.35), inset 0 1px 0.5px hsl(24 100% 96% / 0.55), inset 0 -2px 4px hsl(9 80% 34% / 0.40);

    --neu-track: #1c1b18;
    --neu-cap: #2b2925;
    --neu-border: #8f8a7f;
    --neu-light: hsl(36 30% 92% / 0.09);
    --neu-dark: hsl(20 28% 2% / 0.62);

    --clay-bg: #3d2219;
    --clay-bg-accent: #592c1e;
    --clay-text: #ece9e1;
    --clay-border: hsl(14 68% 68% / 0.24);
    --clay-shadow: 0 18px 34px -12px hsl(12 40% 2% / 0.62), inset 0 5px 10px hsl(18 85% 86% / 0.16), inset 0 -8px 14px hsl(12 48% 3% / 0.48);
    --clay-shadow-sm: 0 10px 20px -8px hsl(12 40% 2% / 0.58), inset 0 4px 8px hsl(18 85% 86% / 0.16), inset 0 -5px 10px hsl(12 48% 3% / 0.46);

    --brutal-bg: #271914;
    --brutal-tag-bg: #171714;
    --brutal-border: #ece9e1;
    --brutal-shadow-color: #ff765f;
  }
}

:root[data-theme='ink'] {
  color-scheme: dark;

  --bg-canvas: var(--ink-canvas);
  --surface-1: var(--ink-surface-1);
  --surface-2: var(--ink-surface-2);
  --surface-raised: var(--ink-raised);
  --text-primary: var(--ink-text);
  --text-secondary: var(--ink-text-2);
  --text-muted: var(--ink-muted);
  --rule: var(--ink-rule);
  --control-line: var(--ink-control);
  --accent: var(--ink-accent);
  --accent-hover: var(--ink-accent-hover);
  --on-accent: var(--ink-on-accent);
  --status-success: var(--ink-success);
  --status-error: var(--ink-error);

  --shadow-hue: 16 32% 4%;
  --elevation-1: 0 1px 2px hsl(var(--shadow-hue) / 0.45), 0 3px 8px hsl(var(--shadow-hue) / 0.30);
  --elevation-2: 0 2px 5px hsl(var(--shadow-hue) / 0.50), 0 8px 18px hsl(var(--shadow-hue) / 0.36);
  --elevation-3: 0 4px 10px hsl(var(--shadow-hue) / 0.56), 0 14px 32px hsl(var(--shadow-hue) / 0.42);
  --elevation-4: 0 6px 16px hsl(var(--shadow-hue) / 0.62), 0 24px 48px hsl(var(--shadow-hue) / 0.48);
  --elevation-5: 0 10px 24px hsl(var(--shadow-hue) / 0.68), 0 36px 72px hsl(var(--shadow-hue) / 0.56);

  --glass-tint: #191816;
  --glass-alpha: 88%;
  --glass-blur: blur(14px) saturate(155%);
  --glass-border: #8f8a7f;
  --glass-rim: hsl(36 40% 94% / 0.14);
  --glass-muted: #ada89d;
  --glass-accent: #ff927f;
  --glass-scrim: hsl(24 16% 3% / 0.72);

  --liquid-tint: #191816;
  --liquid-alpha: 84%;
  --liquid-lens-bg: hsl(30 10% 10% / 0.30);
  --liquid-lens-rim: hsl(28 60% 92% / 0.34);
  --liquid-lens-edge: #8f8a7f;
  --liquid-cta-tint: #ff765f;
  --liquid-cta-alpha: 92%;
  --liquid-cta-bg: color-mix(in srgb, var(--liquid-cta-tint) var(--liquid-cta-alpha), transparent);
  --liquid-cta-specular: hsl(20 100% 96% / 0.45);
  --liquid-cta-shadow: 0 6px 22px -4px hsl(9 90% 56% / 0.35), inset 0 1px 0.5px hsl(24 100% 96% / 0.55), inset 0 -2px 4px hsl(9 80% 34% / 0.40);

  --neu-track: #1c1b18;
  --neu-cap: #2b2925;
  --neu-border: #8f8a7f;
  --neu-light: hsl(36 30% 92% / 0.09);
  --neu-dark: hsl(20 28% 2% / 0.62);

  --clay-bg: #3d2219;
  --clay-bg-accent: #592c1e;
  --clay-text: #ece9e1;
  --clay-border: hsl(14 68% 68% / 0.24);
  --clay-shadow: 0 18px 34px -12px hsl(12 40% 2% / 0.62), inset 0 5px 10px hsl(18 85% 86% / 0.16), inset 0 -8px 14px hsl(12 48% 3% / 0.48);
  --clay-shadow-sm: 0 10px 20px -8px hsl(12 40% 2% / 0.58), inset 0 4px 8px hsl(18 85% 86% / 0.16), inset 0 -5px 10px hsl(12 48% 3% / 0.46);

  --brutal-bg: #271914;
  --brutal-tag-bg: #171714;
  --brutal-border: #ece9e1;
  --brutal-shadow-color: #ff765f;
}
```

### 3.5 Exact Material CSS & SVG Recipes

#### A. Global Inline SVG Displacement Filter Markup (Mount once inside `<body>` in `Notebook.astro`)

Uses deterministic edge-bevel red/green normal maps (`#808080` neutral center = zero center text distortion; curved edges = true optical rim refraction) with zero runtime JS overhead.

```html
<!-- Mounted once at top of <body> in src/layouts/Notebook.astro -->
<svg class="svg-material-defs" width="0" height="0" aria-hidden="true" focusable="false">
  <defs>
    <!-- 1. Circular Convex Lens Refraction (Hero Attention Loupe, 104x104) -->
    <filter id="liquid-lens-filter" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
      <feImage
        result="lens-map"
        preserveAspectRatio="none"
        href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Cdefs%3E%3ClinearGradient id='x' x1='0' y1='0' x2='1' y2='0'%3E%3Cstop offset='0' stop-color='%23ff8080'/%3E%3Cstop offset='.22' stop-color='%23808080'/%3E%3Cstop offset='.78' stop-color='%23808080'/%3E%3Cstop offset='1' stop-color='%23008080'/%3E%3C/linearGradient%3E%3ClinearGradient id='y' x1='0' y1='0' x2='0' y2='1'%3E%3Cstop offset='0' stop-color='%2380ff80'/%3E%3Cstop offset='.22' stop-color='%23808080'/%3E%3Cstop offset='.78' stop-color='%23808080'/%3E%3Cstop offset='1' stop-color='%23800080'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='100' height='100' fill='%23808080'/%3E%3Crect width='100' height='100' fill='url(%23x)' style='mix-blend-mode:hard-light' opacity='.85'/%3E%3Crect width='100' height='100' fill='url(%23y)' style='mix-blend-mode:hard-light' opacity='.85'/%3E%3C/svg%3E"
      />
      <feDisplacementMap in="SourceGraphic" in2="lens-map" scale="16" xChannelSelector="R" yChannelSelector="G" result="refracted" />
      <feGaussianBlur in="refracted" stdDeviation="0.45" />
    </filter>

    <!-- 2. Pill Bevel Refraction (Hero Primary CTA Capsule) -->
    <filter id="liquid-cta-filter" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency="0.008 0.014" numOctaves="1" seed="4" result="wave" />
      <feGaussianBlur in="wave" stdDeviation="3" result="soft-wave" />
      <feDisplacementMap in="SourceGraphic" in2="soft-wave" scale="8" xChannelSelector="R" yChannelSelector="G" />
    </filter>
  </defs>
</svg>
```

#### B. Complete Material Reference CSS (`src/styles/materials.css`)

```css
/* ==========================================================================
   TACTILE MONOGRAPH — 6-MATERIAL SYSTEM RECIPES (src/styles/materials.css)
   ========================================================================== */

.svg-material-defs {
  position: absolute;
  inline-size: 0;
  block-size: 0;
  overflow: hidden;
  pointer-events: none;
}

/* --------------------------------------------------------------------------
   1. FLAT / MINIMALISM (Base ~86%)
   -------------------------------------------------------------------------- */
body {
  background-color: var(--bg-canvas);
  background-image: var(--flat-grain);
  color: var(--text-primary);
}

.mat-flat-inset {
  background-color: var(--surface-1);
  border: var(--border-hairline) solid var(--rule);
  border-radius: var(--radius-flat);
}

.mat-flat-raised {
  background-color: var(--surface-raised);
  border: var(--border-hairline) solid var(--rule);
  border-radius: var(--radius-flat);
  box-shadow: var(--elevation-1);
}

/* --------------------------------------------------------------------------
   2. GLASSMORPHISM — FROSTED (Transient & Floating Layers)
   Fallback chain: Solid tint -> Frosted backdrop-filter -> Reduced-transparency solid
   -------------------------------------------------------------------------- */
.mat-glass {
  --text-muted: var(--glass-muted);
  --accent: var(--glass-accent);
  --control-line: var(--glass-border);
  position: relative;
  background-color: var(--glass-tint); /* Solid fallback */
  border: var(--border-hairline) solid var(--glass-border);
  border-radius: var(--radius-glass);
  box-shadow: inset 0 1px 0 var(--glass-rim), var(--elevation-3);
}

.mat-glass[data-variant='header'] {
  border-radius: 0;
  border-inline: 0;
  border-block-start: 0;
  box-shadow: inset 0 -1px 0 var(--glass-rim), var(--elevation-2);
}

.mat-glass[data-variant='chip'] {
  border-radius: var(--radius-glass-sm);
  box-shadow: inset 0 1px 0 var(--glass-rim), var(--elevation-2);
}

.mat-glass[data-variant='modal'] {
  box-shadow: inset 0 1px 0 var(--glass-rim), var(--elevation-5);
  contain: layout style;
}

@supports (backdrop-filter: blur(1px)) {
  @media (prefers-reduced-transparency: no-preference) {
    .mat-glass {
      background-color: var(--glass-bg);
      backdrop-filter: var(--glass-blur);
      -webkit-backdrop-filter: var(--glass-blur);
    }
  }
}

/* Cursor-tracked subtle specular rim on glass modal (pointer-fine only) */
.mat-glass[data-specular]::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1px;
  background: radial-gradient(
    180px 120px at var(--mx, 50%) var(--my, 0%),
    var(--glass-rim),
    transparent 72%
  );
  -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  opacity: var(--spot-opacity, 0);
  pointer-events: none;
  transition: opacity var(--dur-fast) var(--ease-out);
}

/* --------------------------------------------------------------------------
   3. LIQUID GLASS (Max 2 Hero Elements: Optical Lens + Primary CTA Capsule)
   Fallback chain: Solid -> Frosted Glass -> Chromium SVG feDisplacementMap
   -------------------------------------------------------------------------- */

/* 3a. Optical Inspection Lens (Signature Moment in Attention.astro) */
.mat-liquid-lens {
  position: absolute;
  inset-block-start: 0;
  inset-inline-start: 0;
  z-index: var(--z-lens);
  inline-size: 6.5rem;  /* 104px */
  block-size: 6.5rem;   /* 104px */
  border-radius: var(--radius-liquid);
  border: var(--border-hairline) solid var(--liquid-lens-edge);
  background: radial-gradient(
    circle at var(--lx, 32%) var(--ly, 28%),
    var(--liquid-lens-rim) 0%,
    var(--liquid-lens-bg) 48%,
    transparent 100%
  );
  box-shadow:
    inset 0 1.5px 2px var(--liquid-lens-rim),
    inset 0 -2px 4px hsl(var(--shadow-hue) / 0.18),
    var(--elevation-3);
  pointer-events: none;
  opacity: 0;
  transform: translate3d(var(--lens-x, 50%), var(--lens-y, 50%), 0) scale(0.86);
  transition: opacity var(--dur-fast) var(--ease-out);
}

.mat-liquid-lens[data-active='true'] {
  opacity: 1;
}

/* Tier 2 Fallback (Safari / Firefox): Frosted lens */
@supports (backdrop-filter: blur(1px)) {
  @media (prefers-reduced-transparency: no-preference) {
    .mat-liquid-lens {
      backdrop-filter: blur(2.5px) saturate(165%) contrast(1.06);
      -webkit-backdrop-filter: blur(2.5px) saturate(165%) contrast(1.06);
    }
  }
}

/* Tier 1 Enhancement (Chromium + fine pointer): True optical SVG displacement */
@supports (backdrop-filter: url(#liquid-lens-filter)) {
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-transparency: no-preference) {
    .mat-liquid-lens {
      backdrop-filter: url(#liquid-lens-filter) saturate(175%) contrast(1.08);
      -webkit-backdrop-filter: url(#liquid-lens-filter) saturate(175%) contrast(1.08);
    }
  }
}

/* 3b. Liquid Glass Primary CTA Capsule (Home Hero only) */
.mat-liquid-cta {
  position: relative;
  isolation: isolate;
  overflow: clip;
  border-radius: var(--radius-liquid);
  background-color: var(--accent); /* Tier 3 solid fallback */
  color: var(--on-accent);
  border: var(--border-hairline) solid color-mix(in srgb, var(--on-accent) 26%, transparent);
  box-shadow: var(--liquid-cta-shadow);
  transition:
    transform var(--dur-fast) var(--spring-press),
    background-color var(--dur-fast) var(--ease-out),
    box-shadow var(--dur-base) var(--ease-out);
}

/* Specular light sweep tracking cursor (--mx, --my) */
.mat-liquid-cta::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background:
    radial-gradient(120px 64px at var(--mx, 30%) var(--my, 15%), var(--liquid-cta-specular), transparent 70%),
    linear-gradient(180deg, hsl(0 0% 100% / 0.18) 0%, transparent 48%);
  opacity: 0.72;
  pointer-events: none;
  transition: opacity var(--dur-fast) var(--ease-out);
}

.mat-liquid-cta:hover {
  background-color: var(--accent-hover);
}

.mat-liquid-cta:hover::before {
  opacity: 1;
}

@supports (backdrop-filter: blur(1px)) {
  @media (prefers-reduced-transparency: no-preference) {
    .mat-liquid-cta {
      background-color: var(--liquid-cta-bg);
      backdrop-filter: blur(10px) saturate(155%);
      -webkit-backdrop-filter: blur(10px) saturate(155%);
    }
  }
}

@supports (backdrop-filter: url(#liquid-cta-filter)) {
  @media (hover: hover) and (pointer: fine) and (prefers-reduced-transparency: no-preference) {
    .mat-liquid-cta {
      backdrop-filter: url(#liquid-cta-filter) blur(6px) saturate(165%);
      -webkit-backdrop-filter: url(#liquid-cta-filter) blur(6px) saturate(165%);
    }
  }
}

/* --------------------------------------------------------------------------
   4. NEUMORPHISM (Small Tactile Controls — WCAG 1.4.11 & 2.4.7 Compliant)
   Always includes >= 4.4:1 structural border + non-shadow active cue
   -------------------------------------------------------------------------- */
.mat-neu-keycap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background-color: var(--neu-cap);
  color: var(--text-primary);
  border: var(--border-hairline) solid var(--neu-border);
  border-radius: var(--radius-neu-key);
  box-shadow: var(--neu-shadow-raised);
  transition:
    transform var(--dur-instant) var(--spring-press),
    box-shadow var(--dur-instant) var(--ease-out),
    border-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.mat-neu-keycap:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.mat-neu-keycap:active {
  transform: translateY(1px) scale(var(--motion-press));
  box-shadow: var(--neu-shadow-pressed);
}

.mat-neu-switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  min-block-size: var(--target);
  padding: var(--space-4) var(--space-8);
  background-color: var(--neu-track);
  color: var(--text-primary);
  border: var(--border-hairline) solid var(--neu-border);
  border-radius: var(--radius-liquid);
  box-shadow: var(--neu-shadow-inset);
  transition:
    border-color var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out);
}

.mat-neu-switch .neu-thumb {
  display: inline-grid;
  place-items: center;
  inline-size: 2rem;
  block-size: 2rem;
  border-radius: 50%;
  background-color: var(--neu-cap);
  border: var(--border-hairline) solid var(--neu-border);
  box-shadow: var(--neu-shadow-raised);
  transition:
    transform var(--dur-base) var(--spring-snappy),
    background-color var(--dur-fast) var(--ease-out),
    border-color var(--dur-fast) var(--ease-out);
}

/* Explicit non-shadow active state (WCAG 1.4.11) */
.mat-neu-switch[aria-pressed='true'],
.mat-neu-switch[data-state='on'] {
  border-color: var(--accent);
}

.mat-neu-switch[aria-pressed='true'] .neu-thumb,
.mat-neu-switch[data-state='on'] .neu-thumb {
  background-color: var(--accent);
  color: var(--on-accent);
  border-color: var(--accent);
}

/* --------------------------------------------------------------------------
   5. CLAYMORPHISM (404, Empty States, About Skill Medallions)
   -------------------------------------------------------------------------- */
.mat-clay {
  background-color: var(--clay-bg);
  color: var(--clay-text);
  border: var(--border-hairline) solid var(--clay-border);
  border-radius: var(--radius-clay);
  box-shadow: var(--clay-shadow);
  transition: transform var(--dur-clay) var(--spring-clay);
}

.mat-clay[data-variant='badge'] {
  display: inline-grid;
  place-items: center;
  inline-size: 3rem;
  block-size: 3rem;
  background-color: var(--clay-bg-accent);
  border-radius: var(--radius-clay-sm);
  box-shadow: var(--clay-shadow-sm);
}

.mat-clay[data-interactive='true']:hover {
  transform: translateY(-2px) scale(1.025, 0.985);
}

.mat-clay[data-interactive='true']:active {
  transform: scale(1.04, 0.94);
  transition-duration: var(--dur-fast);
}

/* --------------------------------------------------------------------------
   6. NEUBRUTALISM (Quarantined: Index Badges, Stack Tags, #lab-log Cards)
   -------------------------------------------------------------------------- */
.mat-brutal-card {
  background-color: var(--brutal-bg);
  color: var(--text-primary);
  border: var(--border-brutal) solid var(--brutal-border);
  border-radius: var(--radius-brutal);
  box-shadow: var(--brutal-shadow-card);
  transition:
    transform var(--dur-fast) var(--spring-snappy),
    box-shadow var(--dur-fast) var(--spring-snappy);
}

.mat-brutal-tag {
  display: inline-flex;
  align-items: center;
  padding: var(--space-2) var(--space-8);
  font: var(--type-micro)/1.4 var(--font-mono);
  background-color: var(--brutal-tag-bg);
  color: var(--text-primary);
  border: var(--border-brutal) solid var(--brutal-border);
  border-radius: var(--radius-brutal);
  box-shadow: var(--brutal-shadow-tag);
  transition:
    transform var(--dur-instant) var(--ease-out),
    box-shadow var(--dur-instant) var(--ease-out),
    background-color var(--dur-instant) var(--ease-out);
}

.mat-brutal-index {
  display: inline-grid;
  place-items: center;
  min-inline-size: 2.25rem;
  min-block-size: 2.25rem;
  font: var(--type-label)/1 var(--font-mono);
  font-weight: var(--weight-semibold);
  background-color: var(--accent);
  color: var(--on-accent);
  border: var(--border-brutal) solid var(--brutal-border);
  border-radius: var(--radius-brutal);
  box-shadow: var(--brutal-shadow-tag);
}

@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .mat-brutal-card:hover {
    transform: translate(-2px, -2px);
    box-shadow: var(--brutal-shadow-hover);
  }
  .mat-brutal-card:active {
    transform: translate(3px, 3px);
    box-shadow: 1px 1px 0 0 var(--brutal-shadow-color);
  }
  .mat-brutal-tag[data-interactive='true']:hover {
    transform: translate(-1px, -1px);
    box-shadow: 3px 3px 0 0 var(--brutal-shadow-color);
    background-color: var(--brutal-bg);
  }
  .mat-brutal-tag[data-interactive='true']:active {
    transform: translate(2px, 2px);
    box-shadow: 0 0 0 0 var(--brutal-shadow-color);
  }
}

/* ==========================================================================
   ACCESSIBILITY PREFERENCE OVERRIDES (All 6 Materials)
   ========================================================================== */

/* 1. Reduced Transparency */
@media (prefers-reduced-transparency: reduce) {
  body { background-image: none; }
  .mat-glass,
  .mat-liquid-cta {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }
  .mat-glass { background-color: var(--glass-tint); }
  .mat-liquid-cta { background-color: var(--accent); }
  .mat-liquid-lens {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
    background: transparent;
    border: 2px solid var(--accent);
    box-shadow: none;
  }
  .command::backdrop { background: var(--ink-canvas); }
}

/* 2. High Contrast (prefers-contrast: more) */
@media (prefers-contrast: more) {
  .mat-glass,
  .mat-liquid-cta {
    backdrop-filter: none !important;
    -webkit-backdrop-filter: none !important;
  }
  .mat-glass {
    background-color: var(--bg-canvas);
    border: 2px solid var(--text-primary);
    box-shadow: none;
  }
  .mat-neu-keycap,
  .mat-neu-switch,
  .mat-neu-switch .neu-thumb,
  .mat-clay {
    border: 2px solid var(--text-primary);
    box-shadow: none;
  }
  .mat-flat-inset,
  .mat-flat-raised {
    border-color: var(--text-primary);
  }
}

/* 3. Windows High Contrast / Forced Colors */
@media (forced-colors: active) {
  .mat-glass,
  .mat-liquid-cta,
  .mat-liquid-lens,
  .mat-clay,
  .mat-brutal-card,
  .mat-brutal-tag,
  .mat-brutal-index,
  .mat-neu-keycap,
  .mat-neu-switch {
    backdrop-filter: none !important;
    box-shadow: none !important;
    background-color: Canvas;
    color: CanvasText;
    border: 1px solid CanvasText;
  }
  .mat-liquid-cta,
  .mat-neu-switch[aria-pressed='true'] .neu-thumb,
  .command-list li[aria-selected='true'] {
    background-color: Highlight;
    color: HighlightText;
    border-color: Highlight;
  }
}

/* 4. Reduced Motion */
@media (prefers-reduced-motion: reduce) {
  .mat-clay,
  .mat-brutal-card,
  .mat-brutal-tag,
  .mat-neu-keycap,
  .mat-neu-switch .neu-thumb,
  .mat-liquid-cta,
  .mat-liquid-lens {
    transition: none !important;
  }
  .mat-clay:hover,
  .mat-clay:active,
  .mat-brutal-card:hover,
  .mat-brutal-card:active,
  .mat-brutal-tag:hover,
  .mat-brutal-tag:active,
  .mat-neu-keycap:active {
    transform: none !important;
  }
}
```

---

## 4. UX & Motion Specification

### 4.1 Information Architecture & User Flows

#### Site Routes & Home Section Order

| Route | Purpose | Section Order (Top → Bottom) | Primary Material Split |
|---|---|---|---|
| `/` (Home) | Portfolio overview & primary conversion | 1. Sticky Header → 2. Hero + Attention Figure → 3. Selected Work (`#work`) → 4. How I Work (`#approach`) → 5. The Lab (`#lab-log`) → 6. Experience & Education (`#experience`) → 7. Contact (`#contact`) → 8. Footer | ~85% Flat · 6% Frosted · 2% Liquid · 1.5% Neu · 5.5% Brutal (`#lab-log` + tags) |
| `/projects/[slug]` | Technical case studies (`openprep`, `comsatsprephub`, `edulearn`, `hotel-management-system`) | 1. Sticky Header → 2. Back Link + Case Header → 3. Case Overview (Meta + Preview/Proof) → 4. Sticky TOC Rail + MDX Prose (`Architecture`, `ProjectEvidence`) → 5. Next Case Study → 6. Footer | ~93% Flat · 4% Frosted · 1% Neu · 2% Brutal (index + stack tags) |
| `/about` | Personal story, tools, portrait, Remotion showreel | 1. Sticky Header → 2. Page Intro → 3. Bio Prose + Portrait → 4. Tools I Use (3 Clay badges) → 5. Showreel Video + Transcript Disclosure → 6. Footer | ~92% Flat · 4% Frosted · 1% Neu · 3% Clay (3 medallions) |
| `/colophon` | Live design-system & WCAG proof page | 1. Sticky Header → 2. Page Intro → 3. Type & Layout → 4. Paper/Ink Contrast Tables → 5. Six-Material Contrast Tables → 6. Motion & Build → 7. Footer | ~95% Flat · 4% Frosted · 1% Neu |
| `/404` | Graceful dead-end recovery | 1. Sticky Header → 2. Claymorphic "Page Not Found" Card → 3. Recovery CTAs → 4. Footer | ~80% Flat · 15% Clay · 4% Frosted · 1% Neu |

#### Primary User Flows

1. **Recruiter Scanning in 30 Seconds:**
   - **0–5s (Above the Fold):** Reads role eyebrow (`AI undergraduate / Frontend developer`), serif headline (`I build tools for how we learn.`), availability dot (`Open to internships · Islamabad, Pakistan`), and `Liquid Glass` Primary CTA (`Selected work ↓`).
   - **5–20s (Work Index):** Scans 3 numbered rows anchored by high-contrast `Neubrutalist` index stamps (`01`, `02`, `03`), animated `12,100` metric, concise outcome copy, and `≤5` scannable stack tags.
   - **20–30s (Action):** Clicks `Get in touch ↗`, presses `⌘K` (signaled by tactile `Neumorphic` keycap) to jump straight to Résumé or Copy Email, or clicks a project row.
2. **Developer / Engineer Reading a Case Study:**
   - Clicks any Work row → native cross-document View Transition morphs the `1080×680` preview into the case-study hero.
   - Scans structured metadata + `Architecture.astro` 4-node flow diagram + expandable `<details>` specs.
   - Reads `68ch` 100% `Flat` prose with sticky left TOC and scroll-driven reading progress bar; finishes at `Next case study ↗` without visual fatigue.
3. **Client / Hiring Manager Contacting:**
   - Reaches `#contact` via nav link, Hero quiet button, or `⌘K`.
   - Either clicks one-tap email copy (`MorphIcon` morphs copy → checkmark + `Frosted Glass` toast confirms) or submits the 3-field `Flat` form (Formspree async POST with live loading/success/error states, or `mailto:` draft composer when `PUBLIC_FORMSPREE_ID` is unset).

### 4.2 Wireframes (Desktop ≥ 1024px & Mobile 360–480px)

#### Home (`/`)

```text
DESKTOP (>=1024px, max-width 1200px)
+-------------------------------------------------------------------------+
| [FLAT -> GLASS @ >24px scroll]                                          |
| [MA] Mushtaq Ahmad          Work   About   Contact    [NEU ☾/☀] [NEU ⌘K]|
+-------------------------------------------------------------------------+
| [FLAT] 8-col Hero Copy                | [FLAT INSET] 4-col Attention    |
| AI UNDERGRADUATE / FRONTEND DEV       | +-----------------------------+ |
| I build tools                         | | Attention map   [NEU ✦ On]  | |
| for how we *learn.*                   | |  . . (LIQUID LENS 104px) .  | |
| I'm Mushtaq Ahmad...                  | |  ~~~ Bezier curves ~~~      | |
| [LIQUID CTA: Selected work ↓]  Touch↗ | | ↳ tools → learn       0.82  | |
|                                       | +-----------------------------+ |
|                                       | ● Open to internships · PKT     |
+-------------------------------------------------------------------------+
| [FLAT] SELECTED WORK (2026 / Three case studies)                        |
| [BRUTAL 01] | EDUCATION · WEB / 2026     | [FLAT FRAME 1080x680]        |
|             | OpenPrep                   | +-------------------------+  |
|             | 12,100+ questions...       | | Screenshot              |  |
|             | [BRUTAL] React / Supabase  | | [GLASS hover chip: ↗]   |  |
|             | Read case study ↗          | +-------------------------+  |
| (Rows 02, 03 repeat same Flat + Brutal badge/tags + Glass chip pattern) |
+-------------------------------------------------------------------------+
| [FLAT] HOW I WORK (3 equal columns, 1px top rules, zero shadows)        |
| [Design for interruption] | [Check model's work] | [Keep context close] |
+-------------------------------------------------------------------------+
| [BRUTAL — QUARANTINED SECTION] THE LAB (2x2 grid, 2px border, 4px shdw) |
| +-----------------------------+   +-----------------------------------+ |
| | OCT 2026 / CLASSICAL ML     |   | JUN–JUL 2026 / APPLIED AI         | |
| | What survives the split?    |   | Can a model reply drive a quiz?   | |
| +-----------------------------+   +-----------------------------------+ |
| (2 more cards below)                                                    |
+-------------------------------------------------------------------------+
| [FLAT] EXPERIENCE & EDUCATION (2-col ruled chronological rows)          |
+-------------------------------------------------------------------------+
| [FLAT] LET'S TALK (2-col: Intro + Copy [MorphIcon] | 3-field Form)      |
+-------------------------------------------------------------------------+
| [FLAT] Footer: Mushtaq Ahmad / The Lab Notebook   Colophon GitHub In    |
+-------------------------------------------------------------------------+

MOBILE (360px–480px)
+-----------------------------------+
| [FLAT->GLASS] [MA] W A C [☾] [⌘K] |
+-----------------------------------+
| [FLAT] Eyebrow + Hero H1 + Copy   |
| [LIQUID->FROSTED CTA]  [Quiet ↗]  |
| [FLAT INSET] Attention (8.5rem h) |
|   (No Liquid Lens; [NEU] toggle)  |
| ● Open to internships             |
+-----------------------------------+
| [FLAT] Selected Work              |
| [BRUTAL 01] OpenPrep + [BRUTAL]s  |
| [FLAT FRAME] Preview (no hover)   |
+-----------------------------------+
| [FLAT] How I Work (1-col stack)   |
+-----------------------------------+
| [BRUTAL] The Lab (1-col stack)    |
+-----------------------------------+
| [FLAT] Timeline (1-col stack)     |
+-----------------------------------+
| [FLAT] Contact (1-col form)       |
+-----------------------------------+
```

#### Case Study (`/projects/[slug]`)

```text
DESKTOP (>=1024px)                                  MOBILE (360px)
+-------------------------------------------------+ +-----------------------+
| [FLAT->GLASS] Sticky Header                     | | [GLASS] Header        |
+-------------------------------------------------+ +-----------------------+
| [FLAT] ← Selected work                          | | [FLAT] ← Selected     |
| [BRUTAL 01] EDUCATION · WEB                     | | [BRUTAL 01] Title     |
| H1: OpenPrep                                    | | Outcome lead          |
| Outcome lead paragraph                          | | [FLAT] 2-col Meta     |
+-------------------------------------------------+ | [BRUTAL] Stack tags   |
| [FLAT] 1fr Meta + [BRUTAL] Tags | 3fr Preview   | | [FLAT] Preview        |
+-------------------------------------------------+ | [FLAT] Inline TOC     |
| [FLAT] Sticky Rail | [FLAT] 68ch MDX Prose      | | [FLAT] Prose          |
|  On this page      |  ## Problem / Constraints  | | [FLAT INSET] 2x2 Arch |
|  [==== progress]   |  [FLAT INSET] Architecture | | [FLAT] Next Case ↗    |
|  1. Problem        |   4-node SVG + <details>   | +-----------------------+
|  2. Approach       |  [FLAT INSET] Evidence dl  |
+-------------------------------------------------+
| [FLAT] Next case study: COMSATSPrepHub ↗        |
+-------------------------------------------------+
```

#### About (`/about`), Contact (`/#contact`), and 404 (`/404`)

```text
ABOUT (/about) — Desktop                 404 (/404) — Desktop & Mobile
+--------------------------------------+ +----------------------------------+
| [FLAT] Intro: From Skardu to Isb.    | | [FLAT->GLASS] Header             |
| 7fr Bio Prose        | 4fr Portrait  | +----------------------------------+
| [CLAY badge] Tools   | [FLAT] Frame  | | [CLAY CARD — radius 28px]        |
| [CLAY badge] Data    |               | |   [CLAY emblem: 404 compass]     |
| [CLAY badge] AI      |               | |   404 / LAB NOTEBOOK             |
| [FLAT] 16:9 Showreel + <details>     | |   Page not found.                |
+--------------------------------------+ |   Try the work index or home.    |
                                         | +--------------------------------+
CONTACT (/#contact) — Desktop            | [FLAT SOLID: Selected work ↗]    |
+--------------------------------------+ | [FLAT QUIET: Home]               |
| [FLAT] Let's talk.  | [FLAT] Form    | +----------------------------------+
| email [MorphIcon]   | [Name] [Email] |
| GitHub · LinkedIn   | [Message.....] |
| Résumé ↗            | [Send/Draft ↗] |
+--------------------------------------+
```

### 4.3 Motion Map Table

| Component | Trigger | Property Animated | Duration / Easing / Spring Token | Purpose | Reduced-Motion Fallback | Touch Fallback |
|---|---|---|---|---|---|---|
| **Buttons & Icon Controls** | `:hover` / `:active` | `transform` (`translateY(-2px)` / `scale(0.97)`), `background-color` | `--dur-fast` (`160ms`) `--spring-press` / `--ease-out` | Immediate physical press confirmation (`[#10]`). | Color/border change only; `transform: none`. | No hover lift; `:active` scale `0.97` retained. |
| **Magnetic CTAs (`<Magnetic>`)** | Fine pointer within `80px` | `transform: translate3d(x, y, 0)` (clamped `±6px`) | JS spring `snappy` (`500 / 35 / 1`) | Subtle gravitational pull toward primary actions. | Disabled completely (`transform: none`). | Disabled (`pointer: coarse`). |
| **Glass & Liquid Specular Light** | Fine pointer move inside element | CSS vars `--mx`, `--my`, `--spot-opacity` (radial mask/gradient) | `--dur-fast` (`160ms`) `--ease-out` | Simulates physical rim reflection tracking light source. | Static top-left specular gradient (`opacity: 0.72`). | Static top-left specular gradient; zero pointer tracking. |
| **Sticky Nav Glass Transition** | Scroll past `24px` sentinel (`IO`) | `background-color`, `box-shadow`, `backdrop-filter` | `--dur-base` (`240ms`) `--ease-out` | Separates chrome from scrolling content cleanly. | Instant attribute swap without transition. | Identical scroll-sentinel trigger. |
| **Hero Text Mask Reveal** | Initial paint (`scrollY < 40`) | `transform: translateY(96% → 0)` inside `overflow: clip` | `--dur-slow` (`420ms`) `--ease-out`, `--motion-stagger` (`60ms`) | Editorial typesetting entrance without hiding content from No-JS. | Renders immediately at final position. | Runs identically on load. |
| **Scroll-Driven Section Reveals (`<Reveal>`)** | Viewport entry (`0% → 75%`) | `transform: translateY(12px → 0)`, `opacity: 0.84 → 1` | `animation-timeline: view()` (`entry 0% entry 75%`); IO fallback `--dur-slow` `--ease-out` | Paces vertical reading cadence while staying legible at entry. | Static `opacity: 1`, `translateY(0)`. | Runs identically via `view()` or IO. |
| **Project → Case Study Continuity** | Click `.project-link` | Shared preview bounds & cross-fade (`view-transition-name`) | `--dur-slow` (`420ms`) `--spring-smooth` (MPA View Transition + WAAPI FLIP fallback) | Preserves spatial context between index and case study (`[#16]`). | `@view-transition { navigation: none }`; instant navigation. | Identical native View Transition. |
| **Theme Toggle Circular Reveal** | Click `.theme-toggle` | `::view-transition-new(root)` `clip-path: circle(0 → R)` | `--dur-slow` (`420ms`) `--ease-out` | Visually anchors Paper ↔ Ink polarity change to the switch. | Instant `data-theme` swap; `skipTransition()`. | Instant `data-theme` swap (avoids mobile paint spike). |
| **`⌘K` Palette Open & Filter** | `⌘K` / button click; typing | Modal: `transform: scale(0.96 → 1)`, `opacity`; Rows: WAAPI FLIP `translateY` | Open: `--dur-base` (`240ms`) `--spring-snappy`; Filter: `--dur-base` `--spring-smooth` | Keeps keyboard search responsive (`<150ms` INP) and spatially clear. | Instant open and instant DOM row filtering. | Same `scale` open; no pointer spotlight. |
| **Clay Squash & Bounce (`<ClayCard>`)** | Hover / Press / 404 load | `transform: scale(1.04, 0.94) → scale(1, 1)` | Press: `--dur-fast`; Rebound: `--dur-clay` (`820ms`) `--spring-clay` (`420 / 11 / 1`) | Communicates soft, molded elasticity on friendly/empty states (`[#3]`). | Static geometry (`transform: none`). | Tap triggers `:active` squash + rebound; no hover. |
| **Brutal Hard-Shadow Press** | `:hover` / `:active` on `#lab-log` cards & interactive tags | `transform: translate(-2px,-2px)` / `translate(3px,3px)`, `box-shadow` offset | `--dur-instant` (`100ms`)–`--dur-fast` (`160ms`) `--spring-snappy` | Tactile mechanical ink-stamp depression into its own offset shadow. | Border/background color highlight only; no shift. | `:active` press into shadow; no hover lift. |
| **Toast Notification** | Email copy / status event | `transform: translateY(10px → 0)`, `opacity: 0 → 1` | `--dur-base` (`240ms`) `--spring-snappy` | Lightweight non-blocking confirmation. | Instant show/hide. | Identical. |
| **Icon Morphs (`MorphIcon` & Theme)** | Copy click / Theme toggle | `clip-path: path()` copy→check; thumb `translateX` on theme switch | `--dur-base` (`240ms`) `--spring-snappy` | Confirms action in place without layout shift. | Instant opacity swap (`morph-copy` ↔ `morph-tick`). | Identical. |
| **Hero Optical Lens (Signature)** | Pointer move inside `Attention.astro` | `transform: translate3d(x, y, 0) scale(0.86 → 1)`, `--lx`/`--ly` | JS spring `lens` (`260 / 24 / 0.8`) | Optical inspection of attention weights over live SVG curves. | Lens hidden; static highlight toggle only. | Lens hidden; tap tokens or Neu toggle to highlight. |

### 4.4 Signature Moment — *The Attention Optical Lens*

- **Location:** Hero right column (`src/components/Attention.astro`), operating strictly inside `.attention-grid` (`330×147` SVG aspect box + dot grid).
- **Interactive Behavior:**
  1. On fine-pointer devices (`@media (hover: hover) and (pointer: fine)`), entering `.attention-grid` fades in a `104×104px` circular **Liquid Glass Optical Lens** (`<LiquidGlass variant="lens">`, `opacity: 0 → 1`, `scale: 0.86 → 1.0`).
  2. As the user moves the pointer across the 7 headline tokens (`I`, `build`, `tools`, `for`, `how`, `we`, `learn`), the lens tracks the pointer via a 2-axis `motion-dom` spring (`stiffness: 260, damping: 24, mass: 0.8`, `restDelta: 0.05`), clamped to stay within `12px` of `.attention-grid`'s inner bounds.
  3. On Chromium browsers, `backdrop-filter: url(#liquid-lens-filter) saturate(175%) contrast(1.08)` bends the underlying Bezier attention arcs and dot grid around the lens perimeter (`scale="16"` edge normal map) while keeping the optical center flat and legible.
  4. A directional specular highlight shifts `--lx` and `--ly` (`32% ± 18%`, `28% ± 18%`) opposite cursor velocity to mimic overhead light catching curved glass.
  5. Simultaneously, the nearest token's horizontal coordinate highlights its specific Bezier curve (`data-active-token`) and updates the bottom caption readout (`↳ <token> → learn   <weight>`) in real time; leaving restores the default `tools → learn   0.82` (or locked state if the Neumorphic Highlight switch is `aria-pressed="true"`).
- **Layer Stack (Bottom → Top):**
  1. `.attention-grid` inset canvas (`--surface-1` + `16×16px` dot grid).
  2. Base `.attention-plot` SVG (baseline, 6 weighted Bezier curves, 7 token nodes).
  3. `.attention-highlight` SVG overlay (`stroke: var(--accent)`, `stroke-width: 2`).
  4. `<div class="mat-liquid-lens" data-liquid-lens aria-hidden="true">` (`z-index: var(--z-lens)` = `20`, `pointer-events: none`).
  5. Top-right `<NeuControl variant="switch">` highlight button (`z-index: 21`, always clickable above lens).
- **Performance Strategy:**
  - Footprint is strictly bounded to `104×104px` (`10,816 px²`), preventing full-viewport `feDisplacementMap` cost.
  - Bounding rect is measured ONLY on `pointerenter` and `ResizeObserver` — **never** on `scroll`.
  - `IntersectionObserver` pauses the lens loop whenever `.attention-grid` leaves the viewport or `document.hidden === true`.
  - `will-change: transform` is applied exclusively while `[data-motion-moving]` is active and removed on spring rest.
- **Fallback Chain:**
  1. **Chromium + Fine Pointer + Full Transparency + Full Motion:** Full SVG `feDisplacementMap` refraction + spring tracking + dynamic specular + live token weight readout.
  2. **Safari / Firefox + Fine Pointer:** Tier 2 Frosted Lens (`backdrop-filter: blur(2.5px) saturate(165%) contrast(1.06)`) + spring tracking + specular rim + live readout.
  3. **Touch (`pointer: coarse`):** Lens element stays `display: none`; tapping any token or toggling the `<NeuControl>` Highlight switch illuminates the curves and updates the caption.
  4. **`prefers-reduced-transparency: reduce`:** `backdrop-filter: none`, transparent interior, crisp `2px solid var(--accent)` optical reticle ring.
  5. **`prefers-reduced-motion: reduce` or No-JS:** Lens disabled; static high-contrast SVG diagram renders at full clarity with default `tools → learn   0.82`.

### 4.5 Micro-Interaction & State Specification

| Component | Default | Hover (Fine Pointer) | Focus-Visible | Active / Pressed | Disabled | Loading | Success | Error |
|---|---|---|---|---|---|---|---|---|
| **Liquid Glass Primary CTA** (`.mat-liquid-cta`) | `--liquid-cta-bg` (90%/92%), `--on-accent` text, `--liquid-cta-shadow`, `border-radius: 9999px` | `bg: --accent-hover`, `translateY(-2px)`, specular `--mx/--my` `opacity: 1` | `outline: 2px solid --accent`, `outline-offset: 3px` | `transform: scale(0.97)`, `opacity: 0.96` | `opacity: 0.45`, `cursor: not-allowed`, `pointer-events: none` | N/A (anchor link) | N/A | N/A |
| **Flat Solid Button** (`.button-solid`, Form Submit) | `bg: --accent`, `color: --on-accent`, `radius: --radius-flat` (`6px`), `min-h: 44px` | `bg: --accent-hover`, `translateY(-2px)`, `--elevation-1` | `outline: 2px solid --accent`, `outline-offset: 3px` | `transform: scale(0.97)` | `opacity: 0.55`, `cursor: wait` | Inline `14px` CSS border spinner + `"Sending…"` text, `aria-busy="true"` | Re-enabled; form status shows `--status-success` banner | Re-enabled; form status shows `--status-error` + `mailto:` link |
| **Neumorphic Switch** (`.mat-neu-switch`) | Track `--neu-track`, `1px solid --neu-border`, `--neu-shadow-inset`; thumb `--neu-cap` + `--neu-shadow-raised` | `border-color: --accent`; thumb subtle `scale(1.04)` | `outline: 2px solid --accent`, `outline-offset: 3px` | Thumb `scale(0.94)` + `--neu-shadow-pressed` | `opacity: 0.45`, `cursor: not-allowed` | N/A | `aria-pressed="true"` → `border-color: --accent`, thumb fill `--accent` + `--on-accent` icon | N/A |
| **Neumorphic Keycap** (`.mat-neu-keycap`) | `bg: --neu-cap`, `1px solid --neu-border`, `--neu-shadow-raised`, `radius: 6px` | `border-color: --accent`, `color: --accent` | `outline: 2px solid --accent`, `outline-offset: 3px` | `translateY(1px) scale(0.97)`, `--neu-shadow-pressed` | `opacity: 0.45` | N/A | N/A | N/A |
| **`⌘K` Option Row** (`[data-command-option]`) | Transparent bg, `--text-primary`, `min-h: 44px`, `radius: 6px` | `bg: --surface-1` | Driven by `aria-selected="true"`: `bg: --surface-1`, `color: --glass-accent`, `border-inline-start: 3px solid --glass-accent` (survives `forced-colors`) | `transform: scale(0.99)` | N/A | N/A | Executes command & closes modal | Shows Clay `.command-empty` card (`No matching commands.`) |
| **Neubrutalist Lab Card & Tags** (`.mat-brutal-card`, `.mat-brutal-tag`) | `2px solid --brutal-border`, hard offset shadow `4px 4px 0` (card) / `2px 2px 0` (tag) | `translate(-2px, -2px)`, shadow expands `6px 6px 0` (card) / `3px 3px 0` (tag) | `outline: 2px solid --accent`, `outline-offset: 4px` | `translate(3px, 3px)`, shadow collapses to `1px 1px 0` (tag `0 0 0`) | N/A | N/A | N/A | N/A |
| **Claymorphic Card / Badge** (`.mat-clay`) | `--clay-bg`, `--clay-shadow`, `radius: 28px` (`18px` badge) | `translateY(-2px) scale(1.025, 0.985)` | `outline: 2px solid --accent`, `outline-offset: 4px` | `scale(1.04, 0.94)` then `--spring-clay` rebound | N/A | N/A | N/A | N/A |
| **Contact Form Inputs** (`input`, `textarea`) | `bg: --surface-1`, `1px solid --control-line`, `radius: 6px`, `min-h: 44px` | `border-color: --text-secondary` | `border-color: --accent`, `outline: 2px solid --accent`, `outline-offset: 2px`, `bg: --surface-raised` | Same as focus | `opacity: 0.55`, `cursor: not-allowed` | `readonly` during submit | Border briefly `--status-success` on valid reset | `:user-invalid` → `border-color: --status-error`, `2px` border |
| **Copy Email (`MorphIcon`)** | `bg: transparent`, `--text-primary`, `44×44px`, copy icon visible | `bg: --surface-1`, `color: --accent` | `outline: 2px solid --accent`, `outline-offset: 3px` | `scale(0.97)` | `hidden` if no JS | N/A | `data-copied` → `1700ms` checkmark morph + `--status-success` color + Glass Toast | Glass Toast shows raw address fallback |

---

## 5. Accessibility & Performance Guardrails

### 5.1 WCAG 2.2 AA Enforcement

- **Contrast Floors:** All body/secondary/muted text `≥ 4.5:1` (verified `4.77:1`–`17.20:1`); all Frosted Glass text `≥ 5.25:1` and Liquid Glass text `≥ 5.00:1` measured against worst-case `#000000`, `#ffffff`, and `#a83121`/`#ff765f` backdrops; all non-text UI boundaries, icons, and focus indicators `≥ 3.0:1` (verified `3.16:1`–`16.18:1`).
- **Focus & Keyboard:** Global `:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }`. Full keyboard operability for `⌘K` (`Ctrl+K` / `Meta+K`, `Tab` trap, `↑`/`↓` roving `aria-activedescendant`, `Enter`, `Esc`, return focus on close), `<details>` architecture disclosures, Attention highlight switch, and Skip Link.
- **Touch Targets:** Every interactive element (`<a>` in nav/footer, `<button>`, `<summary>`, inputs, switches) enforces `min-block-size: 2.75rem` (`44px`) and `min-inline-size: 2.75rem` for icon buttons.
- **No Shadow-Only Communication:** Neumorphic active states change both border color and thumb fill/icon; `⌘K` selected option uses a `3px` left border (not `box-shadow`), ensuring visibility in Windows High Contrast Mode.

### 5.2 User Preference Matrix

| Media Feature | Exact System Behavior |
|---|---|
| `prefers-reduced-motion: reduce` | Disables all CSS transitions/keyframes, `@view-transition { navigation: none }`, circular theme reveal, magnetic pull, preview 3D tilt, clay squash-bounce, brutal hover translate, evidence count-up, and hero Optical Lens. Final states remain 100% visible. |
| `prefers-reduced-transparency: reduce` | Removes `paper-grain.svg`, sets `backdrop-filter: none !important` on all `.mat-glass`, `.mat-liquid-cta`, and `.mat-liquid-lens`; falls back to solid `--glass-tint` / `--accent`; Optical Lens converts to crisp `2px solid var(--accent)` ring; dialog backdrop becomes solid `--ink-canvas`. |
| `prefers-contrast: more` | Forces `backdrop-filter: none`, solid `--bg-canvas` on glass, removes soft inner/outer shadows on Neumorphic and Clay surfaces, upgrades all component borders to `2px solid var(--text-primary)`. |
| `forced-colors: active` | Strips all `backdrop-filter` and `box-shadow`; maps surfaces to `Canvas` / `CanvasText` with `1px solid CanvasText` borders; maps Liquid CTA, active Neu switch thumb, and selected `⌘K` row to `Highlight` / `HighlightText`. |

### 5.3 Performance Budgets & INP Recovery

| Metric / Constraint | Target Gate | Implementation Enforcement |
|---|---|---|
| **Lighthouse (Mobile, all 4 categories)** | `≥ 95` on `/`, `/projects/openprep`, `/about` | Static Astro HTML, preloaded 4 WOFF2 Latin subsets (`112.6 KB`), responsive AVIF+WebP `srcset` (`540w`/`1080w`). |
| **LCP** | `< 2.0s` (target `< 1.2s`) | No JS-blocked hero visibility; eager case-study preview; zero external font/CDN round trips. |
| **CLS** | `< 0.05` (target `0.00`) | Explicit `width`/`height` + `aspect-ratio` on all images/SVGs/video; `EvidenceCount` hidden sizer span; fixed header height. |
| **INP (including 4× CPU stress)** | `< 150ms` *(fixes existing `520–560ms` failure)* | Delete `.command[open]::before` `filter: blur(2px)` and `.palette-aurora`; remove `data-glass-ready` timer thrash; open `<dialog>` with single composited `transform` + `opacity` and lightweight `blur(14px)`. |
| **Initial JS** | `≤ 90 KB gz` (target `≤ 12 KB gz`) | Keep Astro zero-hydration MPA; lazy-load `pointer-motion.ts` (`≤ 5 KB gz`) only on first qualifying fine-pointer move; lazy-load `webmcp.ts` only if `navigator.modelContext` exists. |
| **Simultaneous `backdrop-filter` Cap** | `≤ 3` visible at once | Max active combination: sticky header (1) + command palette (2) + toast (3). Preview hover chip and Liquid Lens cannot coexist with open modal. |
| **Composited Properties Only** | `transform`, `opacity`, `filter`, `clip-path` | Never animate `width`, `height`, `top`, `left`, `margin`, `padding`, or `backdrop-filter`. |
| **Off-Screen / Hidden Pause** | `0` idle `rAF` frames | `IntersectionObserver` + `visibilitychange` immediately cancel `rAF` in `pointer-motion.ts` and pause any active animations. |
| **4× CPU Mid-Range Android** | `60 fps` steady | `feDisplacementMap` disabled on `pointer: coarse`; zero `getBoundingClientRect()` inside `scroll` listeners. |

### 5.4 Package & No-JS Strategy

- **Keep (already installed in `package.json`):** `astro` (`^6.0.0` / `6.4.8`), `@astrojs/mdx` (`^5.0.0` / `5.0.6`), `motion-dom` (`^15.0.1` / `15.0.1` — Motion's tree-shaken vanilla spring engine), `@fontsource/instrument-serif` (`^5.2.0`), `@fontsource-variable/inter` (`^5.2.0`), `@fontsource/jetbrains-mono` (`^5.2.0`), `satori` (`^0.18.4`), `sharp` (`^0.34.0`), `@vercel/analytics` (`^2.0.0`), `typescript` (`~5.9.3`), `@astrojs/check` (`^0.9.0`).
- **QA CLI Tools (run via `npx` or devDependencies):** `@axe-core/cli@4.14.1`, `lighthouse@13.7.0`.
- **Forbidden Packages:** Do NOT install `gsap`, `lenis`, `locomotive-scroll`, `three`, `react` (in root), or full `framer-motion`.
- **Remove Unused Assets:** Delete `public/CV.png` (`11.00 MB`) and `public/photo.jpeg` (`156 KB`).
- **No-JS Guarantee:** All pages, headings, metrics, diagrams, case-study prose, navigation links, `<details>` disclosures, and `<form action="mailto:...">` render at full `opacity: 1` and remain 100% functional with JavaScript disabled. JS-only controls (`[data-theme-toggle]`, `[data-command-open]`, `[data-attention-toggle]`, `[data-copy-email]`) stay hidden via `:root:not([data-enhanced])`.

---

## 6. Implementation Plan for Gemini 4 Neon

### 6.1 Final File Tree

```text
├── public/
│   ├── CV.png                                  [DEL] (11.00 MB unused)
│   ├── photo.jpeg                              [DEL] (156 KB unused)
│   └── media/, favicon.svg, resume.webp, showreel.* [KEEP]
├── src/
│   ├── components/
│   │   ├── primitives/
│   │   │   ├── GlassSurface.astro              [NEW]
│   │   │   ├── LiquidGlass.astro               [NEW]
│   │   │   ├── NeuControl.astro                [NEW]
│   │   │   ├── ClayCard.astro                  [NEW]
│   │   │   ├── BrutalTag.astro                 [NEW]
│   │   │   ├── Magnetic.astro                  [NEW]
│   │   │   ├── Reveal.astro                    [NEW]
│   │   │   └── SpotlightCard.astro             [NEW]
│   │   ├── Attention.astro                     [MOD]
│   │   ├── Architecture.astro                  [MOD]
│   │   ├── CommandPalette.astro                [MOD]
│   │   ├── Contact.astro                       [MOD]
│   │   ├── EvidenceCount.astro                 [KEEP]
│   │   ├── MorphIcon.astro                     [KEEP]
│   │   ├── ProjectEvidence.astro               [MOD]
│   │   └── ProjectPreview.astro                [MOD]
│   ├── layouts/
│   │   └── Notebook.astro                      [MOD]
│   ├── lib/
│   │   └── spring-css.ts                       [MOD]
│   ├── pages/
│   │   ├── index.astro                         [MOD]
│   │   ├── about.astro                         [MOD]
│   │   ├── colophon.astro                      [MOD]
│   │   ├── 404.astro                           [MOD]
│   │   ├── projects/[slug].astro               [MOD]
│   │   └── og/[card].png.ts, notebook.json.ts, robots.txt.ts, sitemap.xml.ts [KEEP]
│   ├── scripts/
│   │   ├── motion-tokens.ts                    [MOD]
│   │   ├── pointer-motion.ts                   [MOD]
│   │   ├── commands.ts                         [MOD]
│   │   ├── notebook-motion.ts                  [MOD]
│   │   ├── continuity.ts                       [KEEP]
│   │   ├── layout-motion.ts                    [KEEP]
│   │   └── webmcp.ts                           [KEEP]
│   └── styles/
│       ├── tokens.css                          [MOD]
│       ├── materials.css                       [MOD]
│       ├── notebook.css                        [MOD]
│       └── motion.css                          [MOD]
```

### 6.2 Ordered Phased Task List

#### Phase 1 — Foundation

| ID | Files Affected | Deps | Exact Implementation Spec | Acceptance Criteria |
|---|---|---|---|---|
| **T-01** | `public/CV.png`, `public/photo.jpeg` | None | Delete both unused legacy assets from `public/`. Verify no references exist in `src/`. | Neither file exists in `public/` or `dist/` after build; `astro build` succeeds with 0 warnings. |
| **T-02** | `src/styles/tokens.css` | None | Replace contents verbatim with Section 3.4 CSS custom properties (typography, spacing, per-material radii, z-index, motion/spring `linear()` tokens, Paper + Ink semantic colors, hue-tinted `--elevation-0..5`, and all 6 material token sets). Remove legacy `--micro`, `--ui`, `--section`, `--ease`, `--bg`, `--surface`, `--text`, `--muted` aliases once callers are updated in T-20 (or keep temporary 1-line aliases during migration and delete in T-20). | All 6 material token groups present for both Paper and Ink; contrast pairs match Section 3.4 table. |
| **T-03** | `src/styles/materials.css` | T-02 | Replace contents verbatim with Section 3.5B CSS recipes (`.mat-flat-*`, `.mat-glass`, `.mat-liquid-lens`, `.mat-liquid-cta`, `.mat-neu-keycap`, `.mat-neu-switch`, `.mat-clay`, `.mat-brutal-*`, plus all 4 preference media query blocks). | `@supports (backdrop-filter: url(#liquid-lens-filter))` gates Chromium refraction; `prefers-reduced-transparency`, `prefers-contrast: more`, `forced-colors`, and `prefers-reduced-motion` overrides all present. |
| **T-04** | `src/scripts/motion-tokens.ts`, `src/lib/spring-css.ts` | T-02 | Add `press: { stiffness: 700, damping: 30, mass: 0.6 }`, `clay: { stiffness: 420, damping: 11, mass: 1 }`, `lens: { stiffness: 260, damping: 24, mass: 0.8 }` to `springs`, add `clay: 820` to `durations`, export `reducedTransparencyQuery = '(prefers-reduced-transparency: reduce)'` and `useReducedTransparency = () => matchMedia(reducedTransparencyQuery)`. Update `spring-css.ts` to emit `--spring-${name}` matching Section 3.4 durations. | `astro check` passes with 0 errors; `useReducedMotion`, `useReducedTransparency`, `usePointerFine` all exported. |

#### Phase 2 — Reusable Primitives

| ID | Files Affected | Deps | Exact Implementation Spec | Acceptance Criteria |
|---|---|---|---|---|
| **T-05** | `src/components/primitives/GlassSurface.astro` | T-03 | Build polymorphic Astro wrapper (`as?: 'div' \| 'header' \| 'aside' \| 'dialog' \| 'span'`, `variant: 'header' \| 'modal' \| 'toast' \| 'chip'`, `specular?: boolean`, `class?: string`). Emits `.mat-glass`, `data-variant={variant}`, and optional `data-specular` + `data-spotlight="glass"`. | Renders zero extra wrapper divs; applies exact `.mat-glass` variant styling and solid fallback. |
| **T-06** | `src/components/primitives/LiquidGlass.astro` | T-03 | Build `<LiquidGlass variant="lens" \| "cta" href? class?>`. `variant="lens"` emits `<div class="mat-liquid-lens" data-liquid-lens aria-hidden="true"></div>`. `variant="cta"` renders an `<a>` or `<button>` with `.button .mat-liquid-cta`, `data-magnetic`, `data-spotlight="liquid"`, and inner `<span class="magnetic-face"><slot /></span>`. | Lens is `104×104px` `pointer-events: none`; CTA has `44px+` height and `≥5.75:1` worst-case text contrast. |
| **T-07** | `src/components/primitives/NeuControl.astro` | T-03 | Build `<NeuControl variant="switch" \| "keycap" as? pressed? label? class?>`. `switch` emits `.mat-neu-switch` with `aria-pressed` and `<span class="neu-thumb"><slot /></span>`. `keycap` emits `<kbd class="mat-neu-keycap">` or `<button class="icon-button"><kbd class="mat-neu-keycap">`. | Structural border `≥4.4:1`; visible `:focus-visible` ring; `44×44px` minimum interactive target. |
| **T-08** | `src/components/primitives/ClayCard.astro`, `BrutalTag.astro` | T-03 | `<ClayCard variant="empty" \| "badge" interactive? as? class?>` emits `.mat-clay` with `data-variant` and `data-interactive`. `<BrutalTag variant="tag" \| "index" \| "card" interactive? as? class?>` emits `.mat-brutal-tag` / `.mat-brutal-index` / `.mat-brutal-card`. | Clay uses `28px`/`18px` radius and saturated terracotta tokens; Brutal uses `2px` border + zero-blur offset shadow. |
| **T-09** | `src/components/primitives/Magnetic.astro`, `Reveal.astro`, `SpotlightCard.astro` | T-03 | `<Magnetic as? href? class?>` wraps slot in `data-magnetic` + `.magnetic-face`. `<Reveal as? delay? class?>` marks element with `data-reveal` (remains `opacity: 1` without JS). `<SpotlightCard as? class?>` emits `data-spotlight="preview"` with `.preview-edge > .edge-light`. | All three degrade to static semantic HTML when JS is disabled. |

#### Phase 3 — Pages & Core Components

| ID | Files Affected | Deps | Exact Implementation Spec | Acceptance Criteria |
|---|---|---|---|---|
| **T-10** | `src/layouts/Notebook.astro` | T-04, T-05, T-07 | Mount the global SVG filter `<svg class="svg-material-defs">` from Section 3.5A as first child of `<body>`. Update `<header class="site-header">` so `[data-scrolled]` activates `.mat-glass[data-variant="header"]`. Upgrade `.theme-toggle` to `<NeuControl variant="switch">` and `⌘K` trigger to `<NeuControl variant="keycap">`. Update `#toast` to use `<GlassSurface variant="toast">`. | Nav transitions to Frosted Glass after `24px` scroll; text contrast `≥5.25:1`; `prefers-reduced-transparency` → solid `--glass-tint`; SVG `<defs>` mounted once globally. |
| **T-11** | `src/components/Attention.astro` | T-06, T-07 | Rebuild hero figure with `.mat-flat-inset` canvas, `<LiquidGlass variant="lens" />` inside `.attention-grid`, `<NeuControl variant="switch">` for the highlight toggle (`aria-pressed`), and `data-token-x` attributes on each `<g class="plot-token">` + `data-weight` on curves so pointer-motion can update the caption readout live. | Hovering on Chromium refracts curves through `104×104px` lens and updates `↳ <token> → learn`; touch hides lens and lets tap/switch toggle highlight; mobile plot height `≥8.5rem`. |
| **T-12** | `src/components/CommandPalette.astro`, `src/scripts/commands.ts` | T-05, T-07, T-08 | Remove `<div class="palette-aurora">` completely. Wrap `<dialog id="command-palette">` with `.mat-glass[data-variant="modal"][data-specular]`. Render `.command-empty` inside `<ClayCard variant="empty">`. Style `.command-help kbd` with `.mat-neu-keycap`. In `commands.ts`, remove the `glassTimer` / `data-glass-ready` reflow delay so modal opens in a single clean frame without layout thrashing. | Opening `⌘K` achieves `<150ms` INP on 4× CPU throttle; zero results displays Claymorphic card; `aria-selected` row has `3px` left border visible in `forced-colors`. |
| **T-13** | `src/components/ProjectPreview.astro`, `ProjectEvidence.astro`, `Architecture.astro` | T-05, T-09 | In `ProjectPreview.astro`, wrap preview in `<SpotlightCard>` and add a compact `<GlassSurface variant="chip" class="preview-chip">` (shown only on fine-pointer hover/focus of `.work-row`, displaying domain + year). In `ProjectEvidence.astro`, style `.project-evidence` as a 2–4 column `.mat-flat-inset` metric strip. In `Architecture.astro`, apply `.mat-flat-inset` and crisp active-node accent border. | Preview hover chip passes `≥5.25:1` contrast; `.project-evidence` renders clean grid when populated; Architecture nodes stay 100% readable in both themes. |
| **T-14** | `src/pages/index.astro` | T-06, T-08, T-09, T-11, T-13 | Hero Primary CTA uses `<LiquidGlass variant="cta" href="#work">Selected work ↓</LiquidGlass>` (the ONLY Liquid CTA on the site). Work rows use `<BrutalTag variant="index">` for `data.no` and `<BrutalTag variant="tag">` for `data.stack.slice(0, 5)`. `#lab-log` cards use `<BrutalTag variant="card" as="article">` (quarantined Neubrutalist section; remove `.lab-grid article:hover` `-0.3deg` tilt). Keep Hero copy, Work prose, `#approach`, `#experience`, and `#contact` 100% Flat. | Max 2 Liquid Glass elements on Home; `#lab-log` is the sole Neubrutalist section; `≥85%` of viewport area is Flat. |
| **T-15** | `src/pages/projects/[slug].astro`, `src/pages/about.astro`, `src/pages/404.astro` | T-08, T-13 | `[slug].astro`: apply `<BrutalTag variant="index">` to project number and `<BrutalTag variant="tag">` to stack list in `.case-overview`; keep `.case-body` prose 100% Flat. `about.astro`: add 3 `<ClayCard variant="badge" interactive>` category medallions (inline 20px SVGs for Interfaces, Data, AI) beside the 3 `skills` groups. `404.astro`: replace `.notebook-note[data-paper-fold]` with `<ClayCard variant="empty" interactive>` containing a geometric inline SVG compass mark. | Case study prose is 100% Flat; About has exactly 3 Clay badges; 404 Clay card squashes on press and rebounds with `--spring-clay`. |
| **T-16** | `src/components/Contact.astro`, `src/pages/colophon.astro` | T-02, T-03 | `Contact.astro`: add loading spinner state (`aria-busy="true"`), `--status-success` / `--status-error` status banners, and `:user-invalid` field styling on calm Flat surface. `colophon.astro`: update CSS token parser regexes to read new token names from `tokens.css` (`--paper-*`, `--ink-*`, `--glass-*`, `--liquid-*`, `--neu-*`, `--clay-*`, `--brutal-*`) and render verified worst-case contrast tables for all 6 materials. | Contact form displays distinct loading/success/error states; `/colophon` renders zero empty cells and matches Section 3.4 contrast ratios. |

#### Phase 4 — Motion Engine

| ID | Files Affected | Deps | Exact Implementation Spec | Acceptance Criteria |
|---|---|---|---|---|
| **T-17** | `src/scripts/pointer-motion.ts` | T-04, T-11 | Rebuild fine-pointer engine: (1) Remove `measure = true; schedule()` on `window.scroll` — instead re-measure lazily on `pointerenter` or `ResizeObserver` so scrolling never triggers `rAF` or `getBoundingClientRect()`. (2) Add Optical Lens controller for `[data-liquid-lens]` using `springs.lens` (`260/24/0.8`), clamping coordinates inside `.attention-grid`, updating `--lx`/`--ly` specular shift, and highlighting the closest `[data-token-x]` curve + caption. (3) Keep magnetic CTAs (`springs.snappy`), preview edge-light, and glass/liquid `--mx`/`--my` specular. (4) Pause all targets outside viewport via `IntersectionObserver` and on `document.hidden`. | Zero `rAF` frames fired during idle scroll; lens settles cleanly (`data-motion-moving` removed at rest); lazy chunk `≤5 KB gz`. |
| **T-18** | `src/styles/motion.css`, `src/scripts/notebook-motion.ts` | T-04, T-12 | Delete `.command[open]::before` (`filter: blur(2px)`) and `.palette-aurora` `@keyframes notebook-drift` rules from `motion.css`. Replace `--ease-snappy`/`--ease-smooth` references with `--spring-snappy`/`--spring-smooth`/`--spring-clay`. Keep `animation-timeline: view()`, `reading-track`, `MorphIcon`, and View Transitions intact. Update `notebook-motion.ts` to observe `[data-reveal]` and remove obsolete `[data-paper-fold]` listener. | No `filter: blur()` on modal pseudo-elements; all keyframes animate only `transform`, `opacity`, or `clip-path`. |
| **T-19** | `src/scripts/continuity.ts`, `src/scripts/layout-motion.ts` | T-18 | Verify `continuity.ts` and `layout-motion.ts` reference `--spring-smooth` and clean up `view-transition-name` on `finished`. Ensure `inkSpread` skips immediately on `prefers-reduced-motion` or `pointer: coarse`. | Clicking a Work row morphs preview smoothly into `/projects/[slug]` in Chromium and falls back to WAAPI FLIP elsewhere. |

#### Phase 5 — Polish & Responsive Cleanup

| ID | Files Affected | Deps | Exact Implementation Spec | Acceptance Criteria |
|---|---|---|---|---|
| **T-20** | `src/styles/notebook.css` | T-02, T-14, T-15 | Deduplicate all selectors previously shared with `materials.css` (`.command::backdrop`, `.project-preview`, `.site-header`). Replace all legacy tokens (`--bg`, `--surface`, `--text`, `--muted`, `--radius`, `--micro`, `--ui`, `--section`, `--ease`) with new `tokens.css` names. Fix `≤33rem` mobile `.attention-grid` / `.attention-plot` height from `5.75rem` to `8.5rem` so SVG labels stay crisp. Style `.project-evidence` and remove dead `.case-rail` / `.case-prose` unused classes if empty. | Zero duplicate selector blocks across stylesheets; zero undefined CSS variables; mobile `360px` has zero horizontal overflow. |
| **T-21** | `src/styles/materials.css`, `src/styles/notebook.css` | T-20 | Audit every interactive state in Section 4.5 across Paper, Ink, `prefers-contrast: more`, `prefers-reduced-transparency: reduce`, `forced-colors: active`, and `prefers-reduced-motion: reduce`. | Every preference emulation in Chrome DevTools renders cleanly with `≥4.5:1` text and `≥3:1` UI contrast. |

#### Phase 6 — QA & Verification

| ID | Files Affected | Deps | Exact Implementation Spec | Acceptance Criteria |
|---|---|---|---|---|
| **T-22** | Build & Typecheck | T-21 | Run `npm run typecheck` (`astro check`) and `npm run build`. Inspect `dist/_astro/*.js` gzipped sizes. | 0 TypeScript/Astro diagnostics; initial Home JS `≤12 KB gz` (well under `90 KB gz` gate). |
| **T-23** | Performance & 4× CPU INP | T-22 | Run `npm run preview`, audit `/`, `/projects/openprep`, `/about` with Lighthouse mobile, and run 4× CPU throttled interaction check on `⌘K` open, Attention lens/toggle, and theme switch. | Lighthouse `≥95` in all 4 categories; LCP `<2.0s`; CLS `<0.05`; `⌘K` INP `<150ms`; 4× CPU animations hold steady without dropped-frame lockups. |
| **T-24** | Accessibility, No-JS & Cross-Browser | T-22 | Run `@axe-core/cli` across all 6 routes (`/`, `/about`, `/colophon`, `/404`, `/projects/openprep`, `/projects/hotel-management-system`) in Paper & Ink; test keyboard-only flow, JS-disabled rendering, and non-Chromium fallback (Firefox/WebKit or disabled `backdrop-filter: url()`). | 0 axe violations on all 6 routes; 100% keyboard operable; 100% readable with JS disabled; max `≤3` `backdrop-filter` elements visible simultaneously. |

### 6.3 Reusable Primitives API

```ts
// src/components/primitives/GlassSurface.astro
export interface Props {
  as?: 'div' | 'header' | 'aside' | 'dialog' | 'span';
  variant: 'header' | 'modal' | 'toast' | 'chip';
  specular?: boolean;
  class?: string;
}

// src/components/primitives/LiquidGlass.astro
export interface Props {
  variant: 'lens' | 'cta';
  href?: string;
  class?: string;
}

// src/components/primitives/NeuControl.astro
export interface Props {
  variant: 'switch' | 'keycap';
  as?: 'button' | 'kbd';
  pressed?: boolean;
  label?: string;
  class?: string;
}

// src/components/primitives/ClayCard.astro
export interface Props {
  variant: 'empty' | 'badge';
  as?: 'div' | 'section' | 'header' | 'span';
  interactive?: boolean;
  class?: string;
}

// src/components/primitives/BrutalTag.astro
export interface Props {
  variant: 'tag' | 'index' | 'card';
  as?: 'span' | 'li' | 'article' | 'div';
  interactive?: boolean;
  class?: string;
}

// src/components/primitives/Magnetic.astro
export interface Props {
  as?: 'a' | 'button' | 'div';
  href?: string;
  class?: string;
}

// src/components/primitives/Reveal.astro
export interface Props {
  as?: 'div' | 'section' | 'header' | 'h2';
  delay?: number; // ms, optional
  class?: string;
}

// src/components/primitives/SpotlightCard.astro
export interface Props {
  as?: 'figure' | 'div' | 'article';
  class?: string;
}

// src/scripts/motion-tokens.ts (Preference Hooks)
export const useReducedMotion: () => MediaQueryList;
export const useReducedTransparency: () => MediaQueryList;
export const usePointerFine: () => MediaQueryList;
```

### 6.4 Rules for the Implementer (Copy-Paste Block for Gemini 4 Neon)

> **IMPLEMENTER CONTRACT — READ BEFORE EDITING**
> 1. **No truncated files:** Always write complete files; never use `// ... rest unchanged` placeholders.
> 2. **No placeholder logic or invented content:** Do NOT alter any copy, project descriptions, dates, links, metrics, or MDX narratives in `src/data/profile.ts` or `src/content/projects/*.mdx`.
> 3. **Exact tokens only:** Use the exact hex/HSL values, `clamp()` scales, radii, shadows, durations, and `linear()` spring curves defined in Sections 3.4 and 3.5. Do not invent new colors, blurs, or radii.
> 4. **Strict material quarantine:** Never apply Liquid Glass to more than 2 elements on Home (0 on other pages), never apply Neubrutalism outside `#lab-log` cards / index badges / stack tags, never stack Glass on Glass, and never exceed 3 simultaneous `backdrop-filter` layers.
> 5. **Zero-decision execution:** Do not stop to ask questions. For any ambiguity, apply the explicit defaults listed in Section 7.
> 6. **Report deviations:** If any browser API or build constraint forces a change from this specification, finish the build cleanly and list every deviation with file paths and rationale in your final report.

### 6.5 QA Verification Checklist

- [ ] **Typecheck & Build:** `npm run typecheck` and `npm run build` pass with 0 errors; `public/CV.png` and `public/photo.jpeg` absent from `dist/`.
- [ ] **JS Budget:** Sum of initial gzipped JS chunks on `/` is `≤ 12 KB gz` (gate: `≤ 90 KB gz`).
- [ ] **Lighthouse Mobile (`npx lighthouse <url> --only-categories=performance,accessibility,best-practices,seo`):** All 4 scores `≥ 95`, LCP `< 2.0s`, CLS `< 0.05` on `/`, `/projects/openprep`, `/about`.
- [ ] **4× CPU INP & Frame Rate:** Chrome DevTools Performance trace with 4× CPU throttle confirms `⌘K` open INP `< 150ms` and smooth Optical Lens tracking with zero `rAF` frames during idle scroll.
- [ ] **Automated Accessibility (`npx @axe-core/cli`):** 0 critical/serious/moderate violations on `/`, `/about`, `/colophon`, `/404`, `/projects/openprep`, `/projects/hotel-management-system` in both Paper and Ink themes.
- [ ] **Keyboard-Only Pass:** `Tab` through entire Home page, open `⌘K` with `Ctrl+K`/`Meta+K`, navigate with `↑`/`↓`, filter to 0 results (verify Clay empty state), press `Esc` (verify focus returns to trigger).
- [ ] **Preference Emulation Pass (Chrome DevTools Rendering):** Verify `prefers-reduced-motion: reduce`, `prefers-reduced-transparency: reduce`, `prefers-contrast: more`, and `forced-colors: active` in both Paper and Ink.
- [ ] **No-JS Pass:** Disable JavaScript in DevTools; reload `/`, `/projects/openprep`, `/about`, `/404`; verify all headings, metrics, images, `<details>`, and links are visible and usable.
- [ ] **Backdrop-Filter Cap:** Verify at most 3 elements in the live DOM have computed `backdrop-filter !== 'none'` simultaneously.

---

## 7. Open Questions & Missing Assets

### 7.1 Open Decisions (With Applied Defaults)

| # | Decision Needed | Applied Default (Used in This Spec) | Impact If Changed Later |
|---|---|---|---|
| 1 | **Text-accessible Résumé PDF:** Should `/resume.pdf` replace `/resume.webp`? | Keep `profile.ts` auto-detection (`public/resume.pdf` if present, else `/resume.webp`). | Dropping `public/resume.pdf` automatically switches all links with zero code edits. |
| 2 | **Formspree Endpoint:** Will `PUBLIC_FORMSPREE_ID` be configured in Vercel env? | Unset by default → form composes `mailto:` draft cleanly with live status text. | Setting `PUBLIC_FORMSPREE_ID` activates async Formspree POST automatically. |
| 3 | **Case-Study Benchmark Metrics:** Populate optional `p95`, `monthlyActiveUsers`, `quotaWindow`, `indexBenchmark` in MDX frontmatter? | Style `.project-evidence` now (T-13); component stays hidden until frontmatter fields are populated. | Adding real metrics in MDX immediately renders the styled Flat Inset evidence strip. |
| 4 | **Hotel Management System Preview:** Add a screenshot or keep proof-only hero? | Keep proof-only (`2 implementations · 1,001 seeded records`) on `/projects/hotel-management-system`. | Adding `preview` in frontmatter + AVIF/WebP files automatically enables `<ProjectPreview>`. |
| 5 | **Manual "Reduce Transparency" Toggle:** Add an in-UI transparency toggle for Safari/Firefox users (since those browsers don't yet expose `prefers-reduced-transparency`)? | Omitted to keep header chrome minimal; high `88%` glass opacity guarantees WCAG AA even without OS toggle. | Can be added later as a `⌘K` command toggling `data-transparency="solid"` on `<html>`. |

### 7.2 Missing Assets Checklist

| Asset | Exact Target Path | Spec / Format | Priority |
|---|---|---|---|
| Accessible Résumé PDF | `public/resume.pdf` | Text-selectable PDF (not rasterized scan), `< 500 KB` | High (replaces image-only `resume.webp` for screen readers) |
| Hotel Management System Preview *(optional)* | `public/media/hotel-management-system.avif`, `-540.avif`, `.webp`, `-540.webp` | `1080×680` & `540×340`, AVIF + WebP pair | Low (optional enhancement) |
| Real Project Telemetry *(optional)* | `src/content/projects/*.mdx` frontmatter (`p95`, `monthlyActiveUsers`, `quotaWindow`, `indexBenchmark`) | Verified real numbers + short `method` string | Medium (never invent metrics) |

---

## Self-Critique

1. **Does every material have a clear, non-overlapping job?**
   - **Yes.** Flat = reading/structure (~86%); Frosted Glass = transient floating layers (header on scroll, `⌘K`, toast, hover chip); Liquid Glass = surgical optical focus (Hero Attention Lens + Hero Primary CTA, max 2); Neumorphism = physical micro-controls (theme switch, keycaps, attention toggle); Claymorphism = warm human/empty states (404, `⌘K` 0-results, 3 About skill badges); Neubrutalism = raw artifact stamps (`#lab-log` cards, project indices, stack tags). No two materials compete for the same semantic role.
2. **Is ≥80% of the UI flat and calm?**
   - **Yes.** Home is ~85% Flat, Case Studies are ~93% Flat, About is ~92% Flat, Colophon is ~95% Flat. Long-form reading surfaces contain zero glass, zero clay, zero neumorphism, and zero brutalist borders.
3. **Would this look at home on Awwwards rather than a Dribbble template?**
   - **Yes.** Instead of neon gradients, glass-on-glass bento boxes, or floating 3D blobs, it builds on an editorial Paper/Ink monograph with `Instrument Serif`, introduces a genuinely purposeful **Attention Optical Lens** that optically refracts live attention-weight Bezier curves, uses native cross-document View Transitions and CSS `linear()` springs, and fixes the real-world `520ms` INP bottleneck found in the repo's own logs.
4. **Can Gemini 4 Neon implement every task without making a single design decision?**
   - **Audit catch & fix verified:**
     - *Check 1 (Dark-mode Clay & Glass contrast):* Initial drafts risked <4.5:1 on muted glass text and chalky dark clay. Resolved in Section 3.4 by calculating exact worst-case ratios via Node (`5.25:1` worst-case muted text on 88% glass, `5.75:1` / `6.27:1` on Liquid CTA, `12.01:1` on deep burnt terracotta dark clay).
     - *Check 2 (Mobile Attention SVG squashing):* Existing `notebook.css` compressed `.attention-plot` to `5.75rem` at `≤33rem`. Explicitly fixed in Task `T-20` to `8.5rem` so `12px` mono tokens remain legible.
     - *Check 3 (`⌘K` 4× CPU INP failure):* Existing `MOTION-MATERIALS.md` logged `520–560ms` latency caused by `.command[open]::before` (`filter: blur(2px)`) and `.palette-aurora`. Explicitly deleted in Tasks `T-12` and `T-18`.
   - Every color, radius, shadow, blur, spring constant, SVG filter, prop interface, fallback, and acceptance criterion is exact. Ready for handoff.
