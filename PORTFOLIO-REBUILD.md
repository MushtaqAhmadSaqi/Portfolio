# Portfolio rebuild

## 1. Audit

The workspace was already a clean checkout of the supplied repository. Its HEAD matched the GitHub remote at `523f3b1`. I inspected the source tree, content, deployment HTML and full JavaScript pages at 1440 and 360 pixels. The live deployment and checkout represent different revisions, so the observations identify their source. [Original content, including verbatim copy and URLs](https://github.com/MushtaqAhmadSaqi/Portfolio/blob/523f3b16b823f59c68725cf5fb8548d4025a6829/src/data/content.ts)

| Issue | Severity | Evidence | Fix |
|---|---|---|---|
| HTML before JavaScript | Critical | The live response contains a skip link and an empty `#root`. The checkout uses the same document model plus an all-path SPA rewrite. | Generate complete HTML for every page and let unknown URLs return a 404. |
| First five seconds | High | On live desktop, the first work section begins at y=1149 px. The headline describes applications generically and the supporting bio types in. | Put the role, learning-tool focus and a direct Work link above a visible work index. |
| Hierarchy | High | The live hero gives the headline, status badges, social links, portrait frame and current-focus panel comparable emphasis. | Give the statement and first project the space. Put status and stack in the margins. |
| Typography | Medium | Live uses all-caps geometric display text, three remote fonts and transient copy. | Use sentence-case serif display, compact mono metadata and self-hosted Latin subsets. |
| Color and spacing | Medium | Live uses bright green glows, multiple borders and a dotted full-screen background. At 360 px the project index starts at y=1906 px. | Use paper, ink and restrained vermilion. Keep the graph grid inside the attention figure and move the portrait to About. |
| Motion and extras | High | Live visibly types its introduction under the reduced-motion browser setting. The checkout mounts a canvas, capability sensors and a telemetry loop and offers a showreel modal, drawers, filters and summary switches. | Use one illustrative attention map. Keep case-study diagrams, intentional media playback and ordinary navigation. |
| Mobile | High | The 360 px live layout has no page overflow, but the portrait and wrapped social links extend the hero. | Use a compact navigation, two-line headline and a work index that starts without a full-height hero. |
| Accessibility | High | The live typing animation still runs with reduced motion. The checkout diagram nests interactive SVG nodes in a graphic announced as an image. Its theme/menu and overlay patterns need manual review. | Use native anchors, dialog, buttons and disclosure. Expose all diagram explanations as HTML and disable nonessential motion on request. |
| Performance | High | The checkout's type-checked build fails in `App.tsx` and `viewTransition.ts`. Direct Vite compilation produced 89.93 kB gz for the main chunk, 4.37 kB for the React vendor chunk and 115.67 kB for Three.js alone. | Remove runtime React and Three.js. Use static Astro, route-specific enhancement scripts and small lazy media. |
| SEO and share previews | Critical | The live OG URL points to GitHub. No canonical/image tags appeared in the fetched HTML and the projects share an SPA shell in the checkout. | Use per-route canonical URLs, share images, structured data and a generated sitemap. |
| Content proof | High | The checkout has four strong projects, a Formspree placeholder and four project TODOs. It also treats repository URLs as demos and cites early measurements without methods. | Keep the supported results, distinguish demo from source and omit incomplete metrics. |

### Feature decisions

| Decision | Features and reason |
|---|---|
| Keep | Four real projects, source and live links, education, internships, lab notes, `⌘/Ctrl+K`, keyboard access and the contact fallback. Each serves discovery or shows evidence. |
| Rework | Replace three themes with Paper and Ink. Move the interactive SVG diagrams to Approach in each case, the existing 14-second reel to About and the terminal inside the command palette. Use WebMCP only when the browser exposes its API. |
| Rework | Replace the stats ledger with project-level evidence, the toolbox popovers with role-specific stack and grouped About skills, and the five process panels with three examples. Replace the selected-work grid with three direct case-study rows and put the hotel study in the Lab. |
| Cut | Full-bleed Three.js, X-Ray, telemetry, dynamic summaries, work filters, quick-view drawers, canvas video fallback, decorative badges and the global progress bar. The remaining work index has three entries and each link leads directly to the evidence. |

### Source inventory

- Projects: OpenPrep with Mehdi Ali Qoli, COMSATSPrepHub, EduLearn, and the Java Swing plus Express/MongoDB Hotel Management System. The first two have live links. EduLearn has a source repo, and the hotel study has a repo for each implementation.
- Experience and education: Horquva LLC frontend internship (August–September 2026), FlyRank backend internship track (same source period), BS Artificial Intelligence at COMSATS Islamabad (3.60/4.00 as recorded), UTokyo GCI World AI course, intermediate studies in Karachi and prior MDCAT preparation.
- Skills: HTML, CSS, JavaScript, Git, GitHub, Vercel, Netlify, GitHub Pages, React, Vite, Tailwind CSS, Supabase/PostgreSQL/Auth/RLS, Node.js, Express, MongoDB, Mongoose, Gemini, YouTube IFrame API, localStorage, Python, NumPy, pandas, Matplotlib, scikit-learn, Java, Swing, C++ and data structures.
- Six lab entries cover GCI validation, internship work, Gemini JSON, launching OpenPrep, the hotel data set and Java/C++ OOP. Research notes carry the experiments, cases carry launches and timeline entries carry internships.
- Profile material includes Islamabad and Skardu, Asia/Karachi, email, phone, GitHub and LinkedIn, the existing portrait, résumé image, and reel. About carries the biographical and personal details, while Contact promotes email, GitHub and LinkedIn.
- The source also includes three hero status lines, four stat tiles, eighteen technology notes, nine toolbox entries, five process steps, case-study summaries, implementation decisions and diagrams, and a contact pitch. The copy is consolidated around artifacts, verified counts, choices and follow-up work.

## 2. Design direction

The Lab Notebook uses the grammar of a research journal. A large serif statement opens the page, hairlines divide entries, and mono metadata reads like margin notes. The attention illustration makes the AI connection tangible and identifies its weights as illustrative.

The moodboard is uncoated stock, book typography, a red pencil annotation, a cropped product proof and a fine graph-paper figure. The images establish what the projects do. Every non-image element draws from the same two neutral palettes and one vermilion accent.

### Five borrowed patterns

1. **Role before biography.** Brittany Chiang makes the role legible in the first lines. Here the role and direct Work link appear before the visitor has to read the longer story. [Brittany Chiang](https://brittanychiang.com/)
2. **A linked work index with room for images.** NBNZIA groups work into distinct visual encounters, and Godly uses large previews to make individual projects recognizable. The project rows pair one screenshot with one outcome and one direct link. [NBNZIA](https://www.nbnzia.com/) · [Godly](https://godly.website/)
3. **Typography sets the hierarchy.** Paco Coursey's compact project index and Minimal Gallery's quiet labels point to generous headings and legible metadata without decorated cards. That makes project names and constraints easier to scan. [Paco Coursey](https://paco.me/) · [Minimal Gallery](https://minimal.gallery/)
4. **Motion answers input.** Emil Kowalski's work uses motion as feedback. The attention curves and navigation transitions stay brief, with static content underneath. [Emil Kowalski](https://emilkowal.ski/)
5. **One concept per visit.** The Awwwards portfolio and developer galleries reward coherent experiences, with Bruno Simon as a clear example. Here the concept belongs to one SVG figure so the surrounding site can stay familiar. [Awwwards Portfolio](https://www.awwwards.com/websites/portfolio/) · [Awwwards Developer](https://www.awwwards.com/websites/?award=developer) · [Bruno Simon](https://bruno-simon.com/)

Token values and contrast ratios are published at `/colophon`. Instrument Serif carries display type, Inter carries body text, and JetBrains Mono carries labels and code. The fluid scale follows approximately 1.25 on small screens and 1.333 on large screens, with a larger editorial hero tier. The 4px spacing scale is 4, 8, 12, 16, 24, 32, 48, 64, 96, 128 and 160. Motion uses 120, 200 and 480 ms with `cubic-bezier(.2, 0, 0, 1)`.

## 3. Information architecture and wireframes

| Route | Desktop | Mobile |
|---|---|---|
| Home | Sticky navigation, two-column hero with statement and attention figure, then a ruled work index with image proofs. Approach, Lab, timeline and contact follow. | Compact sticky navigation, headline and CTAs, then a short figure. Project titles and outcomes come before screenshots, followed by single-column evidence and timeline. |
| Case study | Shared header, title and outcome, metadata rail and wide preview. A sticky table of contents tracks the reading position beside a single text column. Diagram and prose share that column. | Title and outcome lead into a compact metadata grid and preview. In-flow contents appear before the article. The diagram has a responsive layout and details remain touch-sized. |
| About | Story beside an existing portrait, followed by current interests, skills and the optional reel. | Story leads, portrait and caption follow, and the skills and reel flow in a single column. |
| Contact | Email and social links occupy the left column. Name, email, message and submit occupy the right. | Email, copy and links appear first. Form labels and controls use the full measure below. |
| Colophon and 404 | Tokens and credits use the article grid. The 404 offers direct links back to the work. | Both use the same single-column body measure and navigation. |

## 4. Implementation

Astro emits the portfolio as complete, independently addressable pages. MDX keeps the case-study prose editable alongside its validated data. A few TypeScript modules enhance native navigation and controls, so the site ships without a client UI framework.

The attention map uses the words from the headline and six illustrative connections. Stroke opacity carries the example weights. Its markup is static, animation follows pointer, focus or touch, and the readable state is always available.

I selected OpenPrep, COMSATSPrepHub and EduLearn for the homepage because they make a coherent story about education from three angles: timed practice, guarded AI generation and focused video study. The hotel system shows a different skill set and remains available from the Lab, the command palette and the case-study sequence.

Production files are in the workspace. The tree includes the source, public assets, and deployment configuration.

```text
.
├── .env.example
├── .gitignore
├── PORTFOLIO-REBUILD.md
├── README.md
├── astro.config.mjs
├── package-lock.json
├── package.json
├── public/
│   ├── CV.png
│   ├── favicon.svg
│   ├── media/
│   │   ├── comsatsprephub.avif
│   │   ├── comsatsprephub.webp
│   │   ├── edulearn.avif
│   │   ├── edulearn.webp
│   │   ├── mushtaq.avif
│   │   ├── mushtaq.webp
│   │   ├── openprep.avif
│   │   └── openprep.webp
│   ├── photo.jpeg
│   ├── resume.webp
│   ├── showreel-poster.jpg
│   └── showreel.mp4
├── showreel/
│   ├── package.json
│   └── src/
│       ├── Root.tsx
│       ├── ShowreelComposition.tsx
│       ├── index.ts
│       └── theme.ts
├── src/
│   ├── components/
│   │   ├── Architecture.astro
│   │   ├── Attention.astro
│   │   ├── CommandPalette.astro
│   │   ├── Contact.astro
│   │   ├── ProjectEvidence.astro
│   │   └── ProjectPreview.astro
│   ├── content/
│   │   └── projects/
│   │       ├── comsatsprephub.mdx
│   │       ├── edulearn.mdx
│   │       ├── hotel-management-system.mdx
│   │       └── openprep.mdx
│   ├── content.config.ts
│   ├── data/
│   │   └── profile.ts
│   ├── layouts/
│   │   └── Notebook.astro
│   ├── pages/
│   │   ├── 404.astro
│   │   ├── about.astro
│   │   ├── colophon.astro
│   │   ├── index.astro
│   │   ├── notebook.json.ts
│   │   ├── og/
│   │   │   └── [card].png.ts
│   │   ├── projects/
│   │   │   └── [slug].astro
│   │   ├── robots.txt.ts
│   │   └── sitemap.xml.ts
│   ├── scripts/
│   │   ├── commands.ts
│   │   └── webmcp.ts
│   └── styles/
│       ├── notebook.css
│       └── tokens.css
├── tsconfig.json
└── vercel.json
```

## 5. Migration and copy

- Each project keeps its original slug and moves from `src/data/content.ts` into its own MDX file. Its original diagram nodes and edges are rendered as a graphic with native HTML disclosures. Frontmatter accepts optional measurements, supporting links and demos.
- The profile, Lab, skills and timeline move to `src/data/profile.ts`. The résumé image and portrait are optimized from existing assets. The showreel stays editable through its standalone Remotion project and plays from About.
- The stats, filters and quick views were removed so the homepage links directly to primary work. Live URLs and project source links use distinct labels. The source's generic GitHub profile links remain in Contact and the footer.
- The new copy uses the tracked question-bank and fixture counts. It omits the early Gemini failure-rate estimate, the ML validation lift and latency language until there are dated samples or repeatable measurements.
- The old SPA rewrite is replaced by clean paths for real HTML files. The browser still recognizes the former project and About hash links.
- OpenPrep and COMSATSPrepHub previews are captures of their public interfaces. EduLearn is a capture of the public repository served locally. Its case describes the browser-first implementation.

| Copy | Before, from the checkout | After |
|---|---|---|
| Hero | “Building student tools and learning how machine intelligence works under the hood.” | “I build tools for how we learn.” The role line names AI and frontend, and the introduction names OpenPrep. |
| OpenPrep | “Free exam prep platform with 12,100+ practice questions.” | “I co-built a free way to practice for two national entry tests, with 12,100+ questions and timed mocks.” |
| COMSATSPrepHub | “AI study hub with past papers, GPA tools and Gemini quizzes.” | “I gave COMSATS students one place to find past papers, calculate grades and generate practice quizzes.” |
| EduLearn | “Focused YouTube learning workspace with notes and Pomodoro.” | “I turned YouTube playlists into a study workspace with timestamped notes and a built-in focus timer.” |

## 6. QA

### Baseline mobile Lighthouse

The existing Vercel deployment measured **88 Performance, 88 Accessibility, 100 Best Practices and 100 SEO**, with **3.41 s LCP**, **0.001 CLS** and **138 ms total blocking time**. The accessibility findings included weak contrast, labeling and list semantics. Lighthouse’s narrow SEO result coexists with the empty app mount seen in the raw HTTP response.

### Rebuilt site budgets

Lighthouse used the mobile preset against the local production build. The deployed baseline used the same preset over the public network.

| Route | Performance ≥95 | Accessibility 100 | Best Practices 100 | SEO 100 | LCP <1.8 s | CLS <0.05 |
|---|---:|---:|---:|---:|---:|---:|
| Home | **Fail: 92** | Pass: 100 | Pass: 100 | Pass: 100 | Pass: 0.77 s | Pass: 0.0025 |
| OpenPrep | **Fail: 85** | Pass: 100 | Pass: 100 | Pass: 100 | Pass: 1.30 s | Pass: 0 |
| About | Pass: 100 | Pass: 100 | Pass: 100 | Pass: 100 | Pass: 1.36 s | Pass: 0 |

| Budget | Result | Verification |
|---|---|---|
| Home initial JavaScript ≤90 kB gzipped | **Pass: 3.82 kB** | Gzipped every executable script referenced or embedded by Home. A browser without WebMCP made no request for the separate WebMCP module. |
| Font files ≤120 kB total | **Pass: 112.58 kB** | Summed the four hashed Latin WOFF2 files emitted by Astro. |
| INP <150 ms | **Fail in the stress sample** | Chrome Event Timing recorded a 384 ms maximum across tested interactions with simulated 4G and 4× CPU slowdown. The unthrottled command-palette sample reached 56 ms. Field INP is pending production traffic. |

Home and OpenPrep lost mobile Performance points on total blocking time in Chrome’s trace. Their final samples reached 354 ms and 586 ms respectively. The local LCP and CLS targets passed on all three audited pages.

### Accessibility and behavior

| Check | Result | Verification |
|---|---|---|
| Static HTML, landmarks, skip link, one h1 | Pass | Chromium with JavaScript disabled opened every public page and all four projects. A missing URL returned HTTP 404. Keyboard activation moved focus to main. |
| Responsive layout | Pass | Chrome checked 320, 360, 640, 768, 1024, 1440 and 1920 px. The width checks covered each page, and screenshots covered Paper, Ink, a case study and the mobile home. |
| Zoom and text sizing | Pass | Reflow at the effective 640 px viewport for a 1280 px window at 200% zoom, plus a separate 200% root-text-size check of Home, About, Colophon and OpenPrep. |
| Contrast, focus and target sizing | Pass | The Colophon computes ratios from CSS tokens, including normal text, links, solid buttons and control outlines. Focus rings are 2 px and the primary interactive controls use 44 px targets. |
| Palette, escape and keyboard focus | Pass | Tested Ctrl+K, filtering, the listbox active descendant, arrows, Enter, Tab wrapping, Escape, focus return, terminal commands and clipboard feedback. |
| Architecture and reading progress | Pass | Activated a node, followed its explanation and advanced the case-study contents indicator. Explanations remain available through native disclosures in static HTML. |
| Reduced motion and transparency | Pass | The reduced-motion figure computed no animation. The reduced-transparency dialog used an opaque backdrop. |
| Media and alt text | Pass | Verified image dimensions and alternative text used by the views. The silent showreel made its video request only after playback, and About includes a text description. |
| Automated WCAG scan | Pass | Axe found zero violations across Home, four cases, About, Colophon and 404 in Paper and Ink. The open palette and mobile Home also passed the scan. |
| Full assistive-technology sign-off | Pending | Keyboard and automated checks cover the controls exercised above. A screen-reader pass and independent WCAG 2.2 AA conformance audit remain open. |
| Contact and resilience | Pass in local QA | Mocked a successful Formspree submission and a rejected one. The rejected submission preserved the fields and offered a populated email draft. Live delivery requires the real ID. |
| WebMCP progressive enhancement | Pass in local QA | Confirmed no WebMCP chunk request with the API absent. A stub browser API registered both read-only tools and returned COMSATSPrepHub when filtering for Gemini. |
| SEO and share files | Pass locally | Inspected canonicals and static document content, validated the seven sitemap entries, and checked seven distinct 1200 × 630 PNG cards. Live sharing will use the Vercel build when deployed. |
| Source validation | Pass | Astro checked 21 files with zero errors, warnings or hints. The static production build completed. |

## 7. Missing content

Paths are relative to the repository root.

| Needed | Exact destination | What to supply |
|---|---|---|
| Formspree ID | `.env` locally or Vercel project environment as `PUBLIC_FORMSPREE_ID` | The public form ID from the live endpoint. `.env.example` shows the setting. Email draft is the current submit path. |
| OpenPrep query latency | `src/content/projects/openprep.mdx` → `p95` | A dated p95 in milliseconds and the query or workflow, device or region, and sample size. |
| OpenPrep usage | `src/content/projects/openprep.mdx` → `monthlyActiveUsers` | A measured count and its month, with the definition of an active student. |
| COMSATSPrepHub quota and schema | `src/content/projects/comsatsprephub.mdx` → `quotaWindow` and `promptSchema` | The actual requests-per-user window and a URL to the schema source or documentation. |
| COMSATSPrepHub model reliability | `src/content/projects/comsatsprephub.mdx` → Results | A reproducible before/after error rate with the model, run count and definition of failure, if you want a quantitative result. |
| EduLearn live demo | `src/content/projects/edulearn.mdx` → `demo` | The working public deployment URL. The GitHub source is already linked. |
| Hotel API index benchmarks | `src/content/projects/hotel-management-system.mdx` → `indexBenchmark` | A comparable pre/post timing table for availability queries across the 1,001-record fixture. Include query shape, sample size and runtime conditions. |
| Classical ML experiment figures | `src/data/profile.ts` → first `lab` entry | Split and leakage procedure, baseline, changed run and final validation metric, if you want to publish the scores. |
| Résumé PDF | `public/resume.pdf` | A text-accessible PDF. The next build will use it automatically in Contact and the palette. The current fallback is `public/resume.webp`. |
| Project screenshots | `public/media/openprep.{avif,webp}`, `public/media/comsatsprephub.{avif,webp}`, `public/media/edulearn.{avif,webp}` | Current interface captures are already included. Supply replacement 1080 × 680 files if you prefer different states. A hotel screenshot can go in `public/media/hotel-management-system.{avif,webp}` with a `preview` entry in the hotel's MDX file. |
| Portrait | `public/media/mushtaq.avif` and `public/media/mushtaq.webp` | The existing portrait is in use. A new 800 × 800 crop is optional. |
| Optional links and team details | Relevant file under `src/content/projects/` → `links` or `team` | Project-specific repository URLs for OpenPrep and COMSATSPrepHub if you can share them, and teammate credits where applicable. |
| Production analytics | Vercel project settings and `PUBLIC_ENABLE_ANALYTICS` in the build environment | Enable Vercel Web Analytics if you want page measurement in production. |
