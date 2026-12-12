# 08 · Maintenance guide

Operational handbook for maintaining and updating Mushtaq Ahmad’s portfolio (`The Lab Notebook`, Astro 6 + TypeScript + MDX) after Phase 6.

---

## 1. Local development & production build

Requires **Node.js ≥ 22.12.0** (`node -v`). Keep root packages clean (`package.json` uses zero UI frameworks).

```powershell
# Install dependencies (from repository root)
npm ci

# Start local dev server (HMR)
npm run dev

# Run strict Astro + TypeScript checks
npm run typecheck

# Check Remotion workspace TypeScript separately
npm --prefix showreel exec tsc -- --noEmit

# Build static production output into dist/
npm run build

# Preview exact production output locally
npm run preview -- --host 127.0.0.1 --port 4330
```

> **Windows PowerShell note:** Remember `.ps1` / PowerShell 5.1 uses `;` instead of `&&` for command chaining and requires `-Encoding utf8` when piping UTF-8 text.

---

## 2. Adding or updating a project case study

1. **Create or edit the MDX file** in `src/content/projects/<slug>.mdx`. The filename becomes `/projects/<slug>`.
2. **Match the required schema** enforced by [src/content.config.ts](../../src/content.config.ts):
   - `no`: two-digit zero-padded string (`'01'`, `'02'`, ...) controlling sort order everywhere (`Home`, `Work archive`, `CommandPalette`, `/notebook.json`, previous/next navigation).
   - `title`, `domain`, `year`, `role`, `status`, `outcome`, `proof`, `stack`, `links` (`[{ label, url }]`).
   - `home: true` puts it in **Selected work** on `/` (`false` lists it under `Other projects` / `Work archive`).
   - Optional `team`, `term`, `demo`, `count` (`{ value, suffix?, label }`), and `preview` (`{ name, alt, caption }`).
   - Keep `<h2>` section headings cleanly hierarchical for the automatic sticky **On this page** rail and reading progress bar.
3. **Use `<Architecture />` & `<ProjectEvidence />` safely:** Every `diagram` node referenced in MDX must match supported props in `src/components/Architecture.astro`. Keep numbers honest and cite units/methods in `<ProjectEvidence />`.
4. **Automatic build-time side effects:** Adding an MDX file automatically generates `/projects/<slug>`, `/og/<slug>.png` (`1200×630` Satori card via `src/pages/og/[card].png.ts`), its `/sitemap.xml` entry, its Schema.org `CreativeWork` JSON-LD (`keywords`, `sameAs`), and its Command Palette + `webmcp` listing.

---

## 3. Updating project screenshots & media

- Place project screenshots in `public/media/` as **4 responsive files per capture**:
  - `<name>.avif` and `<name>.webp` at **1080 × 680 px**
  - `<name>-540.avif` and `<name>-540.webp` at **540 × 340 px**
- Never pre-tint UI screenshots to match Ink or Paper — keep real captures unaltered on a `.project-preview` or `.case-image` surface.
- Portrait assets live at `public/media/mushtaq.avif` and `public/media/mushtaq.webp` (`800 × 800`).
- Remove any unused image from `public/media/` only after searching `src/` and `showreel/` to confirm zero references.

---

## 4. Updating personal information & replacing the résumé

- **Profile, timeline, lab log, availability, and links:** Edit [src/data/profile.ts](../../src/data/profile.ts). Changes propagate across Home, About, Contact, footer, `/notebook.json`, Schema.org `Person` JSON-LD, and WebMCP.
- **Replacing the résumé:** Drop a text-accessible PDF file at `public/resume.pdf` and rebuild (`npm run build`).
  - `src/data/profile.ts` detects `existsSync('public/resume.pdf')` at build time and automatically switches every résumé button/link (`Home`, `About`, `Contact`, `CommandPalette`) from `/resume.webp` (`"Résumé image"`) to `/resume.pdf` (`"Résumé PDF"`).
  - Do not commit a placeholder PDF; keep `public/resume.webp` until the real PDF is added.

---

## 5. Updating design tokens, typography & themes

- **Theme colors (`Ink` and `Paper`):** Edit the single source of truth in [src/lib/themes.ts](../../src/lib/themes.ts). It drives:
  1. Inline CSS custom properties (`--bg-canvas`, `--accent`, etc.) emitted before first paint in `Notebook.astro`
  2. `<meta name="theme-color">` light/dark tags
  3. Static Obsidian Glass `/og/*.png` cards
  4. Automated contrast tables on `/colophon` (`src/lib/contrast.ts`)
- **Spacing, type, glass & shadows:** Edit [src/styles/tokens.css](../../src/styles/tokens.css) and [src/styles/materials.css](../../src/styles/materials.css). Run `node scripts/qa/site.mjs` afterwards — it asserts that every row in `/colophon` meets WCAG 2.2 AA contrast thresholds (`4.5:1` text, `3:1` control/focus) in both themes and over `94%` frosted glass.
- **Motion durations & springs:** Edit [src/scripts/motion-tokens.ts](../../src/scripts/motion-tokens.ts). `src/lib/spring-css.ts` samples Motion spring physics at build time into `--spring-press`, `--spring-snappy`, and `--spring-smooth`.
- **Topographic hero drawing:** Curve math lives in [src/lib/ridge-math.ts](../../src/lib/ridge-math.ts), powering both build-time SVGs (`/ridge-ink.svg`, `/ridge-paper.svg`) and the interactive Canvas layer ([src/scripts/hero-ridge.ts](../../src/scripts/hero-ridge.ts)).

---

## 6. Rendering the Remotion showreel

The active showreel lives in `public/showreel.mp4` (`1440×810`, 16 s, 30 fps) with `public/showreel-poster.jpg`. Remotion dependencies are isolated under `showreel/` so root installs stay lean.

```powershell
# First-time setup for showreel authoring/rendering
npm --prefix showreel install

# Render public/showreel.mp4 (30 fps x 16s = 480 frames)
npm run render:showreel
```

- **Composition:** Edit [showreel/src/ShowreelComposition.tsx](../../showreel/src/ShowreelComposition.tsx) and [showreel/src/theme.ts](../../showreel/src/theme.ts).
- **Duration sync:** If duration changes from 16 s, update `00:16` / `16 seconds` in `src/components/Showreel.astro`, `src/components/HomeIntro.astro`, `src/pages/index.astro`, and `scripts/qa/home.mjs`.
- **Transcript:** Keep the `<details>` transcript in `src/components/Showreel.astro` synchronized with every scene shown in the video.
- Wait to run `render:showreel` cleanly without `public/showreel.mp4` overwrite failures; keep an updated `showreel-poster.jpg` matching frame 0 or a representative frame.

---

## 7. Maintaining SEO, CSP & environment variables

- **Canonical domain:** Set `site: 'https://mushtaqahmad.vercel.app'` in [astro.config.mjs](../../astro.config.mjs). It drives `<link rel="canonical">`, `og:url`, `sitemap.xml`, `robots.txt`, `/notebook.json`, and JSON-LD `@id` URLs.
- **Contact form & analytics:** Copy `.env.example` to `.env` (or configure in Vercel Project Settings):
  - `PUBLIC_FORMSPREE_ID=<your-id>` (alphanumeric ID; omit for pure `mailto:` mode)
  - `PUBLIC_ENABLE_ANALYTICS=true` (optional; defaults off)
- **Security headers & CSP:** Configured in [vercel.json](../../vercel.json).
  - If adding an external API or embed domain (for instance, a new form provider or analytics origin), add its exact origin to `connect-src` or `script-src` in `vercel.json` and re-run `node scripts/qa/phase6.mjs` to verify **0 CSP violations**.

---

## 8. Running verification & preparing deployment

### Core checks (no extra packages needed)

```powershell
npm run typecheck
npm --prefix showreel exec tsc -- --noEmit
npm run build
```

### Browser QA & profiling suite (external `$env:TEMP\portfolio-qa-mods`)

Install Playwright Core, Axe Core, and Lighthouse outside the repo so `package-lock.json` stays untouched:

```powershell
npm --prefix "$env:TEMP\portfolio-qa-mods" install --no-save playwright-core@1.66.0 axe-core@4.14.1 lighthouse
# Optional cross-engine download:
npx --prefix "$env:TEMP\portfolio-qa-mods" playwright-core install firefox webkit
```

Start the preview server in one terminal and run scripts in another:

```powershell
npm run preview -- --host 127.0.0.1 --port 4330
```

```powershell
$env:QA_URL = 'http://127.0.0.1:4330'
$env:QA_MODULES = "$env:TEMP\portfolio-qa-mods"
$env:CHROME_PATH = 'C:\Program Files\Google\Chrome\Application\chrome.exe'

node scripts/qa/site.mjs
node scripts/qa/home.mjs
node scripts/qa/cases.mjs
node scripts/qa/phase5.mjs
node scripts/qa/phase6.mjs
node scripts/qa/palette.mjs
```

### Vercel deployment checklist

1. Confirm clean `npm run typecheck` and `npm run build` with zero untracked temp files (`git status`).
2. Verify Vercel env vars (`PUBLIC_FORMSPREE_ID`, optionally `PUBLIC_ENABLE_ANALYTICS`) match your production intent.
3. Deploy via Git push to `main` (Vercel Git integration) or `npx vercel --prod`.
4. After deployment, smoke-test live `Content-Security-Policy` headers, Formspree submission, `/sitemap.xml`, `/robots.txt`, `/og/home.png`, `/showreel.mp4`, and test on physical iOS Safari, Android Chrome, and desktop Firefox.

---

## 9. Troubleshooting common issues

| Symptom | Cause & Fix |
|---|---|
| Remotion `npm run render:showreel` OOM or wrong TS target | Ensure [showreel/tsconfig.json](../../showreel/tsconfig.json) exists so Webpack inside `showreel/` does not walk up to root Astro `tsconfig.json`. |
| Inline Node scripts fail on Windows PowerShell 5.1 | PowerShell strips inner double quotes inside inline `-e '...'`; pipe via `@' ... '@ \| node --input-type=module` instead. |
| Command Palette feels sluggish in headless `--disable-gpu` traces | Normal software-rasterizer `150 ms` network+CPU throttling effect on scrolled pixels (`40–104 ms` 4× throttled vs `24–40 ms` at `1×` CPU). Confirm no duplicate `showModal()` or permanent `backdrop-filter` was re-added. |
| CSP errors in browser DevTools after editing | Check `vercel.json` directives (`script-src`, `style-src`, `connect-src`, `img-src 'self' data:` for inline SVG displacement filter). |
| Showreel modal shows fallback link immediately | Verify `public/showreel.mp4` exists, returns HTTP 200 with byte-range (`206`) support, and matches `video/mp4` H.264 `yuv420p` encoding. |
