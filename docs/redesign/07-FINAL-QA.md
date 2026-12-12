# 07 · Final quality assurance report

**Date:** 12 December 2026 · **Phase:** 6 (Final QA, Performance & Production Readiness)  
**Target production URL:** `https://mushtaqahmad.vercel.app/`  
**Readiness verdict:** **Ready with documented non-blocking limitations**

---

## 1. Executive summary & baseline comparison

Across Phases 1–6, the portfolio migrated from an earlier single-theme layout with slow command-palette interactions to **The Lab Notebook / Field Notes**, a static-first Astro 6 + TypeScript + MDX architecture featuring two WCAG-verified themes (**Ink / Obsidian Glass** and **Paper / Frosted Alabaster**), condensed self-hosted typography, an idle-loaded Skardu contour canvas over a static SVG fallback, a rebuilt 16-second `1440×810` Remotion showreel in an accessible Theater Mode dialog, dynamic build-time Satori OG cards, and strict security/cache headers.

| Dimension | Phase 1 Baseline (`42ee838`) | Phase 6 Final State | Status |
|---|---|---|---|
| Built HTML routes | 8 routes (`dist/`) | **12 static HTML routes** + sitemap + robots + `notebook.json` | Verified |
| OG social cards | 7 generic dark cards | **11 theme-aligned `1200×630` PNGs** (`home`, `work`, `about`, `colophon`, 7 projects) | Verified |
| Command Palette (4× CPU, top, tap / click / Ctrl+K) | `17.5 FPS / 520 ms` desktop; `20.8 FPS / 944 ms` touch (pre-Phase 5 baseline: `264 / 336 / 272 ms` open p75) | **80 / 72 / 48 ms** open p75 (`51.2 / 54.9 / 58.1 FPS`; warm **56 / 40 / 40 ms**) | **Pass (-85% to -91% latency)** |
| Command Palette (1× CPU, top) | Not isolated | **32 / 24 / 40 ms** open p75; **60.0 FPS** tap (`17 ms` worst gap) | **Pass** |
| Production Lighthouse (Desktop median, 5 routes) | Pre-redesign historical: Home 95 / OpenPrep 98 / About 100 (Mobile) | **100 / 100 / 100 / 100** across all 5 routes (`LCP` 258–517 ms, `CLS` ≤ 0.0009) | **Pass** |
| Production Lighthouse (Mobile median, 5 routes) | Not re-run after Phase 2 | **Perf 97–100 · A11y 100 · BP 100 · SEO 100** (`LCP` 1.29–2.27 s, `CLS` ≤ 0.0004) | **Pass** |
| Responsive layout (`320–1920 px`, `800×360`, 400% zoom) | 320 px overflow issues | **0 overflows** across **245 checks** | **Pass** |
| Security headers & CSP | None in `vercel.json` | Security headers + verified strict CSP (`0` runtime violations) | **Pass** |

---

## 2. Testing methodology & environment

All Phase 6 browser, Lighthouse, and regression checks ran locally against a production static build served via `npx astro preview --host 127.0.0.1 --port 4330`.

- **Host OS & runtime:** Windows (`Node v22.23.2`, `npm 10.9.8`)
- **Automated browsers tested locally:**
  - Google Chrome `158.0.8127.37` (`headless: true`, `--disable-gpu` for QA scripts; `--headless=new --disable-gpu` for Lighthouse `13.8.0`)
  - Microsoft Edge `159.0.4402.55` (`headless: true`, `--disable-gpu`)
  - Playwright WebKit `27.2` (`headless: true`)
  - Playwright Firefox `162.0` (`headless: true` — crashed immediately at `browserContext.newPage()` before navigation; see [Browser coverage](#8-cross-browser-coverage))
- **QA tooling (`$env:TEMP\portfolio-qa-mods`, outside repo):** `playwright-core@1.66.0`, `axe-core@4.14.1`, `lighthouse@13.8.0`.
- **Lab vs. Field metrics:** All Lighthouse, LCP, TBT, CLS, and `Event Timing` (`scripts/qa/palette.mjs`) measurements reported below are **lab measurements** collected under synthetic headless conditions. Real-user field Core Web Vitals (**INP**, field LCP, field CLS via CrUX or Vercel Speed Insights) require post-deploy live traffic and are **not** claimed from lab runs.

---

## 3. Issue audit & Phase 6 fixes applied

Independent Phase 6 review identified and resolved the following concrete issues:

| Severity | Finding | Resolution applied |
|---|---|---|
| **P1** | `vercel.json` lacked HTTP security headers, CSP, and immutable asset cache rules. | Added `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, `Strict-Transport-Security`, a verified `Content-Security-Policy`, and `Cache-Control` rules for `/_astro/(.*)` and `/media/(.*)`. |
| **P1** | `src/scripts/hero-ridge.ts` updated `aria-live` status synchronously on keyboard waypoint navigation while the visible HUD readout lagged behind `requestAnimationFrame` interpolation (`phase5.mjs` failure at `slice 0.08`). | Updated `setReadout()` in `src/scripts/hero-ridge.ts` to sync immediately with the selected waypoint during keyboard navigation while preserving smooth pointer/canvas animation. |
| **P2** | `public/favicon.svg` still carried the pre-redesign red `#a83121` / `#f4f1ea` palette rather than Field Notes Obsidian Glass. | Replaced `public/favicon.svg` with `#101619` canvas, `#2b3c46` inset rule, and `#f6ae77` MA monogram matching `.brand-mark`. |
| **P2** | Above-the-fold case-study covers (`ProjectPicture.astro`) and the About portrait (`about.astro`) lacked explicit `fetchpriority="high"` hints; `src/pages/projects/[slug].astro` did not disconnect its `ResizeObserver` / `scroll` / `resize` / `rAF` handles on `pagehide`. | Added `fetchpriority={eager ? 'high' : undefined}` to `ProjectPicture.astro`, `fetchpriority="high"` to `about.astro` portrait, and a `pagehide` cleanup listener in `src/pages/projects/[slug].astro`. |
| **P2** | Structured data in `src/layouts/Notebook.astro` emitted only `[Person]` on Home, Work, and About and lacked `keywords` / `sameAs` on case-study `CreativeWork` nodes. | Added truthful `WebSite` (`/`), `ProfilePage` (`/about`), `CollectionPage` (`/work`), and `CreativeWork` `keywords` + `sameAs` (`projectMeta`) strictly from visible metadata. |
| **P2** | `public/media/paper-grain.svg` (526 B) was unreferenced across `src/` and `showreel/`; `src/pages/colophon.astro` omitted the interactive Canvas hero enhancement. | Deleted unused `public/media/paper-grain.svg` and updated `colophon.astro` copy to match the shipped SVG + interactive Canvas ridge architecture. |
| **P3** | Minor note: `work.html` uses intentional empty `alt=""` on archive thumbnails (`alt` inside an `<a>` already containing project title + description, 0 axe violations); mobile Home card title links (`.project-link`) have bounding boxes of 33 px tall while their full `.work-row` hit target (`::after { inset: 0 }`) spans >280 px high. | Retained current accessible markup; documented under non-blocking polish items. |

---

## 4. Visual design audit

Inspected 10 Phase 6 production captures in [docs/redesign/phase-6/](phase-6/) across both Ink and Paper, desktop (`1440×900`) and mobile (`360×800`):

- **Homepage (`dark-1440-home.jpg`, `light-1440-home.jpg`, `dark-360-home.jpg`, `light-360-home.jpg`):** Name, role, internship availability, Skardu contour relief + Showreel launcher + Islamabad clock, and first featured entry (`PromptDiet` compression fixture) align cleanly on both themes without clutter or wasted vertical space. At `360 px`, the header collapses cleanly to the `MA` monogram + `Work`, `About`, `Contact`, theme switch, and search button.
- **Case Studies (`dark-1440-promptdiet.jpg`, `light-1440-openprep.jpg`):** Asymmetric lead, product screenshots in tinted mats (or full-bleed dark editorial framing), `MY ROLE / STATUS / BUILT WITH` strip, sticky desktop TOC rail, and clear next/previous navigation.
- **Supporting Routes (`dark-1440-work.jpg`, `light-1440-about.jpg`, `dark-1440-colophon.jpg`, `dark-360-404.jpg`):** Consistent editorial rhythm, legible serif/sans/mono hierarchy, clear contrast, and functional 404 recovery links.

---

## 5. Production Lighthouse medians & bundle budget

Measured with `lighthouse@13.8.0` against `http://127.0.0.1:4330` (**median of 3 runs per route per form factor**).

### Mobile (default Lighthouse mobile throttling & emulation)

| Route | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Speed Index |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | **98** | **100** | **100** | **100** | 913 ms | 2196 ms | 117 ms | 0 | 913 ms |
| `/projects/promptdiet` | **99** | **100** | **100** | **100** | 911 ms | 1886 ms | 124 ms | 0 | 911 ms |
| `/projects/openprep` | **100** | **100** | **100** | **100** | 910 ms | 1435 ms | 11 ms | 0 | 910 ms |
| `/work` | **97** | **100** | **100** | **100** | 929 ms | 2265 ms | 129 ms | 0.0004 | 929 ms |
| `/about` | **99** | **100** | **100** | **100** | 945 ms | 1294 ms | 97 ms | 0.0004 | 945 ms |

### Desktop (Lighthouse desktop preset, `1350×940`, 1× CPU)

| Route | Perf | A11y | BP | SEO | FCP | LCP | TBT | CLS | Speed Index |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| `/` | **100** | **100** | **100** | **100** | 309 ms | 517 ms | 1 ms | 0.0002 | 478 ms |
| `/projects/promptdiet` | **100** | **100** | **100** | **100** | 250 ms | 450 ms | 0 ms | 0.0002 | 277 ms |
| `/projects/openprep` | **100** | **100** | **100** | **100** | 251 ms | 331 ms | 0 ms | 0.0002 | 282 ms |
| `/work` | **100** | **100** | **100** | **100** | 258 ms | 258 ms | 0 ms | 0.0009 | 276 ms |
| `/about`\* | **100** | **100** | **100** | **100** | 266 ms | 326 ms | 0 ms | 0.0006 | 338 ms |

*\*Note: Desktop `/about` run 2 of 3 hit a transient Lighthouse internal score-0 trace error; runs 1 and 3 both scored `100 / 100 / 100 / 100` (`LCP 326 ms` / `331 ms`).*

### Production asset & JS/CSS budget (`dist/`)

- **Initial Home JS (4 module scripts + 4 shared imports):** `9,861 B` gzip (`CommandPalette` 2,567 B, `Notebook` 2,338 B, `HomeIntro` 776 B, `Showreel` 399 B, `continuity` 1,739 B, `modal` 1,108 B, `preload-helper` 704 B, `motion-tokens` 230 B) — within the 10 kB budget.
- **Conditional / lazy JS:** `hero-ridge` **2,905 B** gzip (idle on Home when motion & contrast allow), `pointer-motion` **4,527 B** gzip (first fine-pointer move), `showreel` **1,448 B** gzip (on Showreel launch), `webmcp` **616 B** gzip (only when `navigator.modelContext` exists).
- **Home CSS (`Notebook` + `index`):** **12,457 B** gzip (`9,608 B` + `2,849 B`) — within the 14 kB budget.
- **Preloaded WOFF2 fonts (Home):** `112,584 B` raw across 4 files (under 120 kB budget).
- **Showreel (`public/showreel.mp4`):** `3,116,150 B` (`1440×810`, 16 s, 30 fps, H.264 `yuv420p`) with `public/showreel-poster.jpg` (`85,604 B`). **0 bytes of MP4** transferred before user click/Enter (`preload="none"`).

---

## 6. Command palette regression progression

Tested with `scripts/qa/palette.mjs` (`10` alternating cold/warm samples per mode on Chrome `158.0.8127.37`, `--disable-gpu`, simulated 4G).

| Mode & Condition | Phase 1 / Pre-P5 Open p75 | Phase 5 Open p75 | **Phase 6 Open p75** | Phase 6 Warm Median | Phase 6 Close p75 | Phase 6 Open FPS |
|---|---:|---:|---:|---:|---:|---:|
| **4× CPU · Top · Tap (`360×800`)** | 264 ms (orig. touch 944 ms) | 136 ms | **80 ms** | 56 ms | 32 ms | 51.2 FPS |
| **4× CPU · Top · Click (`1440×900`)** | 336 ms (orig. desktop 520 ms) | 120 ms | **72 ms** | 40 ms | 48 ms | 54.9 FPS |
| **4× CPU · Top · `Ctrl+K` (`1440×900`)** | 272 ms | 88 ms | **48 ms** | 40 ms | 48 ms | 58.1 FPS |
| **4× CPU · Scrolled (`#work`) · Tap** | 312 ms | 232 ms | **104 ms** | 72 ms | 32 ms | 54.1 FPS |
| **4× CPU · Scrolled (`#work`) · Click** | 296 ms | 192 ms | **104 ms** | 40 ms | 64 ms | 51.6 FPS |
| **4× CPU · Scrolled (`#work`) · `Ctrl+K`** | 224 ms | 128 ms | **72 ms** | 40 ms | 56 ms | 58.1 FPS |
| **1× CPU · Top · Tap (`360×800`)** | — | 32 ms | **32 ms** | 32 ms | 16 ms | **60.0 FPS** (`17 ms` worst gap) |
| **1× CPU · Top · Click (`1440×900`)** | — | 32 ms | **24 ms** | 16 ms | 40 ms | 55.3 FPS |
| **1× CPU · Top · `Ctrl+K` (`1440×900`)** | — | 32 ms | **40 ms** | 24 ms | 32 ms | 54.4 FPS |

**Diagnosis recap:** Replacing `dialog.showModal()` (which triggered Blink's 638-element top-layer `inert` style/layout cascade) with `createModal` (`dialog.show()`, pre-laid-out `visibility: hidden` + `inert`, `.modal-scrim`, landmark `aria-hidden` scoping, single-element header blur suppression, and deferred close reset) reduced processing work by ~85–91% and kept all top-of-page 4× CPU opens well below 100 ms (`48–80 ms`).

---

## 7. Accessibility, responsive & functional verification

| Suite | Scope verified | Outcome |
|---|---|---|
| `scripts/qa/site.mjs` | **52** `axe-core@4.14.1` WCAG 2.2 AA scans (12 routes × light/dark × 360/1440 + palette); 200% text size at 640 px; skip link; keyboard palette & terminal (`whoami`, `ls`, `contact`, `help`, `theme`); reduced motion & reduced transparency (`backdrop-filter: none`, 0 active animations); `forced-colors: active`; legacy localStorage & blocked localStorage; no-JS heading/control parity; computed Colophon table contrast parity. | **Pass (0 violations)** |
| `scripts/qa/phase6.mjs` (Responsive) | **245** live viewport checks across all 12 routes × Ink & Paper × `[320, 360, 390, 430, 768, 1024, 1280, 1440, 1920]` + mobile landscape `800×360` + 400% zoom reflow (`320×256` on `/`, `/work`, `/projects/promptdiet`, `/about`, `/colophon`). | **Pass (0 overflows, 0 heading skips)** |
| `scripts/qa/home.mjs` | Light & dark parity, `/notebook.json` project ordering, zero `.mp4` network transfer on load, keyboard showreel playback & metadata (`1440×810`, 16 s), contact mailto/Formspree recovery (mocked 503 → 200). | **Pass** |
| `scripts/qa/cases.mjs` | Archive ordering, previous/next circular case navigation, **96** architecture diagram nodes across all 7 projects, 100% scroll reading progress, deep hashes & legacy `#skills` → `/about#toolbox`. | **Pass** |
| `scripts/qa/phase5.mjs` | Hero ridge keyboard (`ArrowRight`/`Enter`) + pointer HUD settle, showreel mute/pause/seek/Escape focus return, 404 `.mp4` native-control fallback, WebMCP mock registration (`list_notebook_projects`, `get_notebook_profile`), route & back/forward history transitions, reduced motion canvas suppression. | **Pass** |
| Isolated PDF résumé test | Temporary `public/resume.pdf` fixture build verified `/resume.pdf` + `Résumé PDF` in `dist/index.html` and `dist/about.html`, then deleted `public/resume.pdf` and rebuilt cleanly to restore `/resume.webp`. | **Pass** |

---

## 8. Cross-browser coverage

Tested interactively in `scripts/qa/phase6.mjs` (theme toggle + reload persistence, command palette filter + Escape, showreel Theater Mode + video load/readyState + Escape, CSS feature detection, 0 runtime errors):

| Engine / Browser | Tested | Version | Feature Support & Result |
|---|---:|---|---|
| **Google Chrome** (Chromium) | Yes | `158.0.8127.37` | `backdropFilter: true`, `scrollTimeline: true`, `startViewTransition: true`, `pageswap: true`, `ridgeCanvas: true`, video `readyState: 1`, **0 errors** |
| **Microsoft Edge** (Chromium) | Yes | `159.0.4402.55` | `backdropFilter: true`, `scrollTimeline: true`, `startViewTransition: true`, `pageswap: true`, `ridgeCanvas: true`, video `readyState: 1`, **0 errors** |
| **Playwright WebKit** (Windows) | Yes | `27.2` | `backdropFilter: true`, `scrollTimeline: true`, `startViewTransition: true`, `pageswap: true`, `ridgeCanvas: true`, video `readyState: 4`, **0 errors** |
| **Playwright Firefox** (Windows) | Partial / Blocked | `162.0` | Headless binary crashed immediately at `browserContext.newPage()` before navigation in this container environment (`Target crashed`). |
| Real macOS/iOS Safari, physical phones | Not tested | — | Windows Playwright WebKit does not substitute for real hardware iOS Safari, Android Chrome GPU compositing, or macOS trackpad/VoiceOver. |

---

## 9. Security, CSP & dependency audit

- **CSP live verification (`scripts/qa/phase6.mjs`):** Simulated `vercel.json`'s exact `Content-Security-Policy` across `/`, `/work`, `/projects/promptdiet`, `/projects/openprep`, `/about`, and `/colophon` plus theme toggle, command palette, attention lens, and Showreel Theater Mode → **0 `securitypolicyviolation` events**, **0 runtime errors**.
- **Source hygiene:** Zero `innerHTML`, zero `dangerouslySetInnerHTML`, zero `eval()` across `src/`. Only two build-time `set:html` usages in `Notebook.astro` (`themeStyles + springStyles` tokens and `<`-escaped JSON-LD). `PUBLIC_FORMSPREE_ID` validated strictly `/^[a-z0-9]+$/i`; `PUBLIC_ENABLE_ANALYTICS` defaults disabled (`false`). `src/scripts/webmcp.ts` registers read-only portfolio tools only (`readOnlyHint: true`).
- **`npm audit --omit=dev` (production tree):** 8 transitive advisories reported (`1 low, 5 moderate, 1 high, 1 critical` across `astro@6.4.8`, `sharp@0.34.5`, `satori@0.18.4`, `css-what`/`svgo`, and dev-only `esbuild`). Because this site builds pure static HTML (`output: "static"`) with trusted author-owned MDX and executes neither Astro SSR nor Sharp/Satori at request time, none of these are exploitable in deployed static hosting. Upgrading `astro` to `7.x` or `satori` to `0.64.x` requires breaking major-version testing outside Phase 6.

---

## 10. Known limitations & external checks

1. **Manual assistive technology & physical hardware:** Screen readers (NVDA, JAWS, VoiceOver, TalkBack) and physical mobile devices were not available in this headless Windows environment; Playwright WebKit `27.2` verified WebKit engine compatibility rather than real Safari on Apple silicon/iOS.
2. **Firefox headless container crash:** Playwright Firefox `162.0` failed during process tab creation (`newPage()`) before hitting the site; quick manual verification in desktop Firefox after deploy is recommended.
3. **External domain reachability from this host:** During Phase 6 checks, `github.com/MushtaqAhmadSaqi`, `promptdiet.vercel.app`, and `edu-learn-ten.vercel.app` returned `HTTP 200`; `linkedin.com` returned `HTTP 999` (expected LinkedIn automated bot block); `openprep.pk` and `regongches.com` timed out (`fetch failed` / `HTTP 000`) from this host's local network/TLS environment (verify those two live project URLs in your own browser or DNS panel).
4. **Contact form & analytics:** Submission was verified against mocked 503 recovery and 200 success responses plus real `mailto:` draft generation; no live Formspree ID or Vercel Web Analytics traffic was exercised locally (`PUBLIC_FORMSPREE_ID` and `PUBLIC_ENABLE_ANALYTICS` remain unset by default).
5. **Real-user field telemetry:** CrUX / Vercel Speed Insights INP will only exist once deployed and visited by real users.

---

## 11. Production readiness assessment

**Verdict: Ready with documented non-blocking limitations.**  
All P0 and P1 issues are resolved; `astro check` (51 files, 0 diagnostics), `showreel` TypeScript check, `astro build` (12 static pages, all assets and OG cards), all five Playwright/axe/regression suites, and all Mobile (97–100 Perf, 100 A11y/BP/SEO) & Desktop (100 across all categories) Lighthouse medians pass cleanly. Deploy to `https://mushtaqahmad.vercel.app/`, confirm Firefox + mobile Safari/Android + `openprep.pk`/`regongches.com` live links post-deploy, and drop `public/resume.pdf` whenever your text-accessible PDF résumé is ready.
