# The Lab Notebook

**Mushtaq Ahmad** — Frontend Engineer & Applied AI Developer · BS Artificial Intelligence undergraduate at COMSATS University Islamabad.

[Live portfolio](https://mushtaqahmad.vercel.app/) · [Work archive](https://mushtaqahmad.vercel.app/work) · [Colophon](https://mushtaqahmad.vercel.app/colophon) · [GitHub](https://github.com/MushtaqAhmadSaqi) · [LinkedIn](https://www.linkedin.com/in/mushtaqahmad12/)

| Ink (Obsidian Glass) | Paper (Frosted Alabaster) |
|---|---|
| ![Mushtaq Ahmad Lab Notebook — Ink dark theme desktop preview](docs/redesign/phase-6/dark-1440-home.jpg) | ![Mushtaq Ahmad Lab Notebook — Paper light theme desktop preview](docs/redesign/phase-6/light-1440-home.jpg) |

---

## Design & Engineering Highlights

- **Field Notes dual-theme system:** Single-source Ink (`#101619` canvas, `#F6AE77` accent) and Paper (`#F7F5EF` canvas, `#933E16` accent) palettes defined in [src/lib/themes.ts](src/lib/themes.ts), powering CSS custom properties before first paint, browser `<meta name="theme-color">`, build-time contrast tables on `/colophon`, and Satori OG cards.
- **Static-first Astro 6 + MDX + TypeScript:** `output: "static"` with zero client-side UI framework hydration (`0` React/Vue islands on public pages). Essential content, navigation, forms, and disclosures remain usable with JavaScript disabled.
- **Interactive Skardu contour hero:** Build-time SVG relief (`/ridge-ink.svg`, `/ridge-paper.svg`) enhanced on idle via [src/scripts/hero-ridge.ts](src/scripts/hero-ridge.ts) with pointer probing, click wave pulses, keyboard waypoint stepping (`ArrowLeft`/`ArrowRight`/`Enter`), `aria-live` readouts, and automatic suspension off-screen or under `prefers-reduced-motion` / `forced-colors`.
- **Command Palette & mini-terminal (`Ctrl/Cmd + K`):** Unified [src/scripts/modal.ts](src/scripts/modal.ts) (`dialog.show()` + `.modal-scrim` + pre-laid-out `inert`) with synchronous query focus, keyboard navigation, and built-in terminal verbs (`whoami`, `ls`, `cat <slug>`, `contact`, `theme`, `clear`, `help`).
- **On-demand Remotion showreel:** 16-second `1440×810` H.264 walkthrough built in standalone [showreel/](showreel/) and presented inside an accessible Theater Mode dialog (`#showreel-dialog`) with play/pause, mute, seek, fullscreen, transcript disclosure, `<video controls>` fallback, and **0 B MP4** transferred before user intent.
- **Native View Transitions & scroll progress:** Motion-gated `@view-transition`, shared preview & Home ↔ About portrait continuity ([src/scripts/continuity.ts](src/scripts/continuity.ts)), CSS `animation-timeline: scroll()` reading indicator with IntersectionObserver fallback, and batched read/write pointer highlights ([src/scripts/pointer-motion.ts](src/scripts/pointer-motion.ts)).
- **SEO, WebMCP & security hardening:** Schema.org JSON-LD (`Person`, `WebSite`, `ProfilePage`, `CollectionPage`, `CreativeWork`), automatic `1200×630` Satori OG PNGs ([src/pages/og/\[card\].png.ts](src/pages/og/%5Bcard%5D.png.ts)), `/sitemap.xml`, `/robots.txt`, read-only WebMCP portfolio tools backed by `/notebook.json` ([src/scripts/webmcp.ts](src/scripts/webmcp.ts)), and strict CSP + security/cache headers in [vercel.json](vercel.json).

---

## Featured Projects & Case Studies

| No. | Project | Domain | Summary |
|---:|---|---|---|
| `01` | [PromptDiet](src/content/projects/promptdiet.mdx) | Applied AI · Developer tools | Restructures LLM prompts and groups repetitive build-log lines to reduce tokens while preserving stack traces and KV-cache prefix stability. |
| `02` | [OpenPrep](src/content/projects/openprep.mdx) | Education · Web | Co-founded with Mehdi Ali Qoli; free IBA Karachi & MDCAT timed practice across 12,100+ MCQs with local-first session recovery. |
| `03` | [COMSATSPrepHub](src/content/projects/comsatsprephub.mdx) | Education · Applied AI | Past papers, GPA/CGPA and NAT calculators, plus schema-validated Gemini quizzes. |
| `04` | [ReGongches](src/content/projects/regongches.mdx) | Commerce · Regional craft | Custom WordPress & WooCommerce storefront connecting Gilgit-Baltistan artisan weavers directly with buyers. |

Three additional engineering studies live in `/work` and `src/content/projects/`: **EduLearn**, **Hotel Management System**, and **VAGAFund**.

---

## Verified Lab Performance & Budgets

*Measured locally in Phase 6 against production static builds served via `astro preview --host 127.0.0.1 --port 4330` (lab benchmarks, distinct from post-deploy real-user field CrUX telemetry).*

| Metric | Measured Result |
|---|---|
| **Initial Home JavaScript** | **9,861 B** gzip (`≤ 10 kB` budget); lazy chunks `hero-ridge` (2,905 B), `pointer-motion` (4,527 B), `showreel` (1,448 B), `webmcp` (616 B) |
| **Home + Shared CSS** | **12,457 B** gzip (`≤ 14 kB` budget) |
| **Self-Hosted WOFF2 Fonts** | **112,584 B** raw across 4 Latin files (`Instrument Serif`, `Instrument Serif Italic`, `Inter Variable`, `JetBrains Mono`) |
| **Lighthouse Desktop (5 routes, 3-run median)** | **100** Perf / **100** A11y / **100** BP / **100** SEO (`LCP` 258–517 ms, `CLS` ≤ 0.0009, `TBT` 0–1 ms) |
| **Lighthouse Mobile (5 routes, 3-run median)** | **97–100** Perf / **100** A11y / **100** BP / **100** SEO (`LCP` 1.29–2.27 s, `CLS` ≤ 0.0004) |
| **Command Palette (`scripts/qa/palette.mjs`)** | **4× CPU top open p75:** **80 ms** tap, **72 ms** click, **48 ms** `Ctrl+K` (vs. 520 ms baseline); **1× CPU tap:** **32 ms / 60.0 FPS** |
| **Accessibility & Responsive QA** | **52** `axe-core` WCAG 2.2 AA scans (**0** violations); **245** viewport checks (`320–1920 px`, `800×360` landscape, `400%` zoom) with **0** overflows & **0** CSP violations |

---

## Project Structure

```text
├── public/                 # Favicon, showreel.mp4 + poster, resume.webp, responsive AVIF/WebP media
├── src/
│   ├── components/         # UI primitives, CommandPalette, Showreel, Attention, Architecture, Contact
│   ├── content/projects/   # 7 schema-validated MDX case studies (01–07)
│   ├── data/profile.ts     # Bio, timeline, lab log, availability, links & build-time résumé check
│   ├── layouts/Notebook.astro
│   ├── lib/                # Ink/Paper palette source, WCAG math, curve math, project helpers
│   ├── pages/              # index, work, about, colophon, 404, projects/[slug], og/[card].png, feeds
│   ├── scripts/            # commands, modal, continuity, hero-ridge, pointer-motion, showreel, webmcp
│   └── styles/             # tokens, notebook, materials, motion, home, editorial CSS layers
├── showreel/               # Isolated Remotion 16-second composition & render workspace
├── scripts/qa/             # Automated Playwright, axe-core, Event Timing & CSP QA suite
└── docs/redesign/          # Phase 1–6 specs, captures, Final QA report & Maintenance guide
```

---

## Quick Start & Commands

Requires **Node.js ≥ 22.12.0**.

```sh
# Install dependencies
npm ci

# Start local development server
npm run dev

# Run strict Astro + TypeScript checks
npm run typecheck

# Build static production output into dist/
npm run build

# Preview production build locally
npm run preview
```

To edit or re-render `public/showreel.mp4` (`1440×810`, 16 s, 30 fps), install the isolated Remotion workspace dependencies first:

```sh
npm --prefix showreel install
npm --prefix showreel exec tsc -- --noEmit
npm run render:showreel
```

---

## Configuration & Content Updates

- **Contact & analytics ([.env.example](.env.example)):** Copy `.env.example` to `.env` (or configure Vercel Environment Variables). Leave `PUBLIC_FORMSPREE_ID` unset for direct `mailto:` fallback, or provide a Formspree form ID to enable async submission with `mailto:` recovery. Set `PUBLIC_ENABLE_ANALYTICS=true` only when Vercel Web Analytics is enabled.
- **Canonical URL ([astro.config.mjs](astro.config.mjs)):** Defaults to `https://mushtaqahmad.vercel.app` for canonical tags, sitemap, `notebook.json`, JSON-LD, and share cards.
- **Case studies & media:** Add/edit MDX entries in `src/content/projects/` (validated by [src/content.config.ts](src/content.config.ts)) and place paired `1080×680` & `540×340` AVIF/WebP captures in `public/media/`.
- **Résumé:** Drop a text-accessible PDF at `public/resume.pdf` and rebuild; [src/data/profile.ts](src/data/profile.ts) detects it automatically at build time and updates every résumé link site-wide from `/resume.webp` to `/resume.pdf`.

---

## Documentation Index

- [Design System & Tokens](docs/redesign/01-DESIGN-SYSTEM.md)
- [Homepage Guide](docs/redesign/04-HOMEPAGE.md)
- [Motion System & Showreel](docs/redesign/06-MOTION-AND-SHOWREEL.md)
- [Final QA Report (Phase 6)](docs/redesign/07-FINAL-QA.md)
- [Maintenance & Deployment Guide](docs/redesign/08-MAINTENANCE-GUIDE.md)
- [Motion & Materials Summary](MOTION-MATERIALS.md)
- [Rebuild Notes](PORTFOLIO-REBUILD.md)
