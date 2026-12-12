# 05 · Content architecture and evidence

12 December 2026 · Phase 4 · [System](01-DESIGN-SYSTEM.md) · [Homepage](04-HOMEPAGE.md) · [Motion and showreel](06-MOTION-AND-SHOWREEL.md)

## Publishing model

Astro reads `src/content/projects/*.mdx` with the glob loader in `src/content.config.ts`. The filename supplies the public slug. Preserve it and existing heading and node IDs when editing. The six earlier project URLs remain valid. The private ledger adds a seventh article. Its public case contains no credentials, member data, balances or private repository URL.

| Field | Purpose and validation |
|---|---|
| `title`, `domain`, `role`, `stack` | Required nonempty text and at least one technology. Optional `year`, `term`, `team` carry dates and credit where established. |
| `no`, `home` | Two-digit unique order and featured flag. The archive groups featured work first. Keep its numbers before the shorter entries. |
| `outcome`, `proof`, `count` | Intro and metadata copy, short evidence line and optional number. A number must occur in the source copy. Keep its units and scope nearby. |
| `status`, `links` | Live site, Source available or Private project. Each public entry requires at least one labeled HTTP(S) destination. Put the main action first. |
| `preview`, `detail` | Each image needs a safe asset name, descriptive alt text and a visible caption. Featured entries require a cover. |
| `diagram` | Four unique nodes with ID, layer, label, sublabel and detail. Labeled edges must join different, defined IDs. Optional for smaller entries. |
| Optional evidence | `demo` and `promptSchema` accept URLs. Existing `p95`, `monthlyActiveUsers`, `quotaWindow` and `indexBenchmark` each require label, value and method. Leave absent without a defensible source. |

`src/lib/projects.ts` checks order collisions, slug syntax and file presence at build time. The collection supplies Home, `/work`, `/projects/[slug]`, palette and terminal, notebook JSON, sitemap and share images. Each case has a canonical URL, OG card, previous and next links with wraparound, a selected-work return and a heading index. The reading progress treatment is progressive enhancement.

## Claim ledger

The source review used public pages, earlier owner-supplied MDX and local sibling checkouts under `D:/PastPaperPrep`. Those checkouts are evidence only. Building the site does not require them.

| Public case under `/projects/` | Evidence reviewed and scope |
|---|---|
| 01 · `promptdiet` | [Repository](https://github.com/MushtaqAhmadSaqi/PromptDiet) and [fixtures](https://github.com/MushtaqAhmadSaqi/PromptDiet/tree/main/backend/fixtures). Checked Python engine passes, FastAPI, storage adapters, React request hook, local engine, Three.js view and separate Remotion source. Ran `build_log_400_lines.txt` through Python `deduplicate_log` and browser `compressLocal`. Both retained the traceback and missing-module error. The same 401 lines became 13 and 16 respectively. Token estimates, exact tokenization and prefix reuse have different meanings. No cache-hit, billing or speed claims. |
| 02 · `openprep` | [OpenPrep](https://openprep.com.pk) and [MDCAT subjects](https://openprep.com.pk/mdcat/mdcat_subject) show practice, mock and subject navigation. The owner's record supplies the 12,100+ question bank, collaboration with Mehdi Ali Qoli, stack and device recovery. A stored attempt can be recovered on that browser. New sets still need connectivity. |
| 03 · `comsatsprephub` | [Live utilities](https://comsatsprephub.vercel.app) and [repository](https://github.com/MushtaqAhmadSaqi/COMSATSPrepHub). Local `Full front end` includes `gpaEngine.js`, `aiQuizService.js`, `api/generate-quiz.js` and `api/_lib/security.js`. Checked the standard 10/40/50 weighting and exclusions, authenticated quota reservation, provider fallback, parsing and rejection of incomplete batches, repeated choices or invalid answer indexes. No live quota or active provider asserted. |
| 04 · `regongches` | [Storefront](https://regongches.store/) and [shop](https://regongches.store/shop/) checked on desktop and mobile. Verified catalogue filters, product presentation, theme assets, canonical, social and structured metadata. Credit covers custom WordPress and WooCommerce frontend work. |
| 05 · `edulearn` | [README and modules](https://github.com/MushtaqAhmadSaqi/EduLearn) document lecture playback, timestamped notes and Pomodoro sessions. |
| 06 · `hotel-management-system` | [Swing application](https://github.com/MushtaqAhmadSaqi/OOP-final-project) and [booking API](https://github.com/MushtaqAhmadSaqi/Hotel-Management-System-DB-Project-) cover related implementations. Checked models, booking controller and seed script. Generated records are synthetic. Separate booking and room writes leave a consistency risk. |
| 07 · `vagafund` | Private `vagafund/VAGAFund` README, manifest, SharePage, AdminFundPage and API/PDF helpers establish VAGAFund as the application and VagaCoin as a ledger unit. Describe transfers, approvals, equal or assigned shares and statements as application behavior. No public financial service is advertised. |

## Editorial components and assets

- Start with the actual user problem. Use H2 sections for workflow, architecture, decisions, observed results and limitations. The route owns H1 and metadata. Use MDX for narrative, scoped HTML headers and a caption for data tables. A literal pipe table can render as paragraph text in this setup.
- `ProjectPicture.astro` supplies responsive sources. Export 1080 × 680 AVIF and WebP plus 540 × 340 versions named `<name>-540.avif` and `<name>-540.webp` in `public/media`. Keep the larger pair unsuffixed. Review at 360 and 1440 CSS pixels and remove identifying data from captures.
- `ProjectPreview.astro` retains the Python fixture diagram on Home. The case cover shows the browser fallback. `CaseFigure.astro` places detail imagery in the MDX flow. New sets are `promptdiet`, `openprep-subjects`, `comsats-nat` and `regongches-shop`. PromptDiet was captured from a local Vite preview with its optional Three.js import externalized and API unavailable to show the real browser path. The other captures came from the live products.
- `Architecture.astro` pairs node links with native disclosures and text describing outgoing edges. Hash navigation opens the matching detail. Users without scripts can read the same material through the summaries.
- About uses the supplied portrait and biographical record. The Lab keeps its interactive attention example and identifies it as illustrative. Colophon describes the implementation. The 404 is excluded from indexing. The Work archive uses native links with no filtering dependency.

## Unverified information and missing assets

- The OpenPrep total was not independently counted. No authenticated exam recovery, payment, provider or quota operation was performed. Dates, personal contributions, education and internships follow the owner record. Avoid inferring dates from repository activity.
- A storefront homepage inspection did not establish a deployed CSP or GA4 loader. Neither site-wide absence nor active integrations can be inferred. Omit conversion, revenue and security claims. No escrow or separate VAGAFund demo mode was established. No database indexing speedup or booking overlap guarantee was verified.
- No approved standalone design posters, brand boards or dated exhibition material were found. Keep the Graphics Co-Head text until originals, dates, credit and publication permission are available. The current résumé is WebP. A real PDF is still needed to publish that format.
- Public project and source destinations were reachable in the review. LinkedIn returned HTTP 999 to the automated check. No live message or order was sent.

[Case and archive screenshots](phase-4/) show the final content with the Phase 5 shell in both themes. The final local build check resolved 264 internal links and 23 media references across 12 HTML files. It found no duplicate IDs within any document.

## Maintenance and Phase 5 handoff

1. Check evidence and contributor attribution first. Update the MDX, source note, media sets and all labels where a number is quoted.
2. Run `npm run typecheck` and `npm run build`. Check `/notebook.json`, sitemap, metadata, the archive, share cards, keyboard order and non-script reading. Check both themes. Use the browser harness in `scripts/qa` with a local preview, Playwright Core and axe-core.
3. Phase 4 checks covered 7 valid entries, 10 invalid schema fixtures, 96 diagram activations across four viewport/theme combinations, case order, canonical links, images, deep links and 52 axe scans. The résumé selector returned the correct path in both simulated file-existence branches. Only the WebP was available for an actual download test.
4. Use real screenshots for the reel. Preserve the distinction between Python and browser results. Keep application interactions independent of motion, scope transition names to a single visible source and destination, and retain the static ridge and no-script playback path.
