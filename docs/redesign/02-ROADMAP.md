# 02 · Six-phase implementation roadmap

[Audit and baseline](00-AUDIT.md) · [Field Notes specification](01-DESIGN-SYSTEM.md) · [Session tracker](03-PROGRESS.md)

**Planning document. Only Phase 1 is complete.** Paths are repository-relative. Proposed filenames describe future work. Start each phase with Git status and the tracker, protect user edits and record changes, verification, unresolved failures and the next boundary. Keep each phase reviewable in isolation. No remote writes or deployment are implied.

| Phase | Depends on | Deliverable | Exit condition |
|---|---|---|---|
| 1 · Discovery | Current checkout and owner brief | This folder, baseline images, diagnosis and specification | Findings separated from proposals, production tree untouched |
| 2 · Foundation and palette | 1 | Repeatable checks, fast commands, semantic tokens, compatible primitives | Functional parity, measured performance and stable theme contracts |
| 3 · Portfolio content | 2 | Verified projects, profile and collection contracts | Valid content graph with no fabricated case or proof |
| 4 · Home and navigation | 2–3 | New hierarchy, navigation, work, demo placement and contact | First-screen proof and keyboard/touch parity in both themes |
| 5 · Detail experience | 3–4 | Case studies, About, Colophon, 404, share imagery | Complete route and content parity, consistent media |
| 6 · Verification | 2–5 | Cross-browser, accessibility, performance and regression report | Results recorded and issues resolved or explicitly left open |

## Phase 2 · Exact sequence

Keep existing project copy, order, routes, media and homepage composition. Introduce the foundation behind existing interfaces. Do not start Phase 3 content or Phase 4 layout during this phase.

### 2.1 · Make the baseline repeatable

- Inspect `git status --short --branch`, `package.json`, current palette and CSS before editing. Run `npm run typecheck`, `npm run build` and `npm run preview -- --host 127.0.0.1 --port 4330`. Use the actual port. Node ≥22.12.0. Use installed dependencies when available.
- Proposed new `scripts/qa/palette.mjs` and `scripts/qa/site.mjs` should accept browser path and preview URL via environment, produce machine-readable results outside public assets, and avoid a developer-specific temp path. Use external Playwright Core/axe when available. Add dev-only dependencies and lock changes only if needed for portable CI. Avoid adding client code for instrumentation.
- Follow the [audit test protocol](00-AUDIT.md#palette-stress-test). Keep one historical replay with preceding attention/preview actions. Run a separate controlled set with the page settled at top, and another scrolled. Record browser, OS, GPU mode, viewport, DPR, pointer, network, CPU, cache and sample count. Distinguish first open after navigation from subsequent opens.
- Measure button click, tap and Ctrl/Meta K independently. Capture Event Timing by interaction ID, event delay, processing and remaining presentation time. Collect rAF intervals, worst gap, p95 and frame count. Separately exercise typing, empty results, clearing, close and theme. Detect a blocked first paint even if subsequent animation is smooth. Save a trace for a slow run and a matched control.

**Exit** · Reproduce or explain differences from the current failure, preserve the raw baseline and validate that the script targets the correct element. No profiling globals in production.

### 2.2 · Isolate modal work and correct command behavior

| File | Proposed change |
|---|---|
| `src/components/CommandPalette.astro` | Preserve native dialog, accessible name, query, listbox/option IDs, empty status, terminal and data attributes. Separate the lightweight command surface from specular effects. Keep the label for each help key in one wrap unit. Make shortcut hints appropriate to device. |
| `src/scripts/commands.ts` | Keep pre-indexed options. Separate open, reset, close and navigation paths. Avoid repeated focus/layout reads, preserve synchronous usable query focus, cancel pending effects after close, and return focus correctly for both triggers and same-page navigation. Report the requested or committed theme correctly in terminal. |
| `src/scripts/layout-motion.ts` | Measure filtering independently. Compare no FLIP to batched reads/writes on changed visible options. Never animate stale lists or block typing. Keep disclosure behavior independent. |
| `src/styles/notebook.css`, `materials.css`, `motion.css` | Isolate dialog sizing, scrim and selection. Measure an opaque first frame and stable header. Test narrowing broad `:has` invalidation, delayed blur, shadow and scale independently. Keep an opaque fallback and no mandatory post-open effect. |
| `src/scripts/pointer-motion.ts`, `notebook-motion.ts` | Measure background pointer and observer work. Suspend irrelevant movement while modal is active if the trace supports it. Revalidate cached geometry on return. Avoid changing demo behavior. |
| `src/scripts/continuity.ts` | Review completion/cancellation semantics for theme switching and rapid toggles. Preserve native anchors, shared previews and fallback receipts. |

Compare one variable at a time, starting with native open and focus, style invalidation, then paint and compositing. The preliminary suppressed-effects run did not meet target. Do not assume blur or list measurement explains first open. If browser focus dominates, test a smaller immediately usable dialog subtree with equivalent navigation and announcements. Reject changes that delay focus, fake latency by deferring user-visible work or replace modal semantics without equivalent behavior.

**Exit** · Test at least ten independent samples per input/profile and report p75, maximum and frame distribution against the [budgets](01-DESIGN-SYSTEM.md#motion-accessibility-and-performance-gates). Preserve Escape, Tab/Shift+Tab, arrows, Enter, no-results announcements, links, terminal back, all seven verbs, copy success/failure with mocks, keyboard reopen, input method editing and trigger restoration. Recheck theme output after rapid changes. If any performance gate misses, log the trace and leave that gate open. Never claim field INP from this run.

### 2.3 · Establish theme and type contracts

1. In `src/styles/tokens.css` map existing public semantic names to the proposed Ink/Paper roles, spacing, type, edge, focus, radius and timing scales. Preserve aliases until every consumer moves. Keep a single source for dark values shared by OS and explicit selection. Keep fallbacks for unsupported CSS features.
2. In `src/pages/colophon.astro` remove brittle literal block splitting and silent token defaults before renaming selectors. Proposed `src/lib/contrast.ts` holds pure luminance, contrast and alpha math. Use named raw palette entries from one build-time source and fail a check on missing colors. Compare rendered colors with the report. Contain or reflow long tables at 320 px without losing header associations.
3. In `src/layouts/Notebook.astro` and `src/scripts/commands.ts` align initial CSS, bootstrap, theme-color metadata, stored preferences and labels. Keep `paper` and `ink` identifiers and legacy keys. Keep direct switching for reduced motion and touch. Preload only used local fonts. Preserve conditional analytics, metadata, JSON-LD, skip link and footer.
4. Reconcile `src/scripts/motion-tokens.ts`, `src/lib/spring-css.ts`, `src/styles/tokens.css` and `motion.css`. Retain a single set of sampled spring definitions and basic easing fallback after comparison. Ensure no motion at idle or under reduced motion.

**Exit** · Verify system light/dark, explicit overrides, both legacy keys, blocked storage, reload, system changes, no-JS and browser theme color. Compare opaque/filtered controls and focus against calculated contrast. No extra font, JavaScript or CSS budget overrun. Colophon agrees with rendered values and does not create page overflow.

### 2.4 · Resolve primitive conflicts without losing semantics

- Keep exports, variant props, `as` behavior, slots and forwarded attributes in `src/components/primitives/`. Start with `GlassSurface.astro` and `NeuControl.astro`. Layout selectors own position and inset. Check computed position for the attention switch, preview chip, header, toast and modal. Keep a single optional filtered layer. Check the transparent chip no longer consumes space.
- Simplify recipes for `BrutalTag.astro` and `ClayCard.astro` without losing ordered lists, articles, badges, hidden states or status announcements. Stop implying actions on inert elements. Keep `LiquidGlass.astro` anchor/button types and lens hooks, `SpotlightCard.astro` figure and edge-light option, `Magnetic.astro` and `Reveal.astro` accessible at rest. Migrate consumers before retiring any wrapper.
- In `src/components/Attention.astro` provide keyboard-equivalent token selection bound to the same caption and weights as click and pointer. In `ProjectPreview.astro` and work-row CSS test a single working case link covering its intended image area, real hit tests and a visible focus perimeter. Keep `data-shared-preview`. No content rewrite or relocation yet.
- Keep current `src/styles/notebook.css`, `materials.css` and `motion.css` boundaries explicit. Remove repeated `.skills` declarations only after equivalence checks. Search source, generated markup, MDX and dynamic class generation before any other deletion.

**Phase 2 acceptance** · Repeat 2.1 after all foundation changes. Typecheck and production build clean. All current eight HTML outputs, seven canonical destinations and seven cards, four notebook cases and working no-script paths remain. Test both themes at 320/360/390/640/768/1024/1440, keyboard and touch, reduced preferences, forced colors, 200% text and a screen reader. Recheck contact fallback, WebMCP stub, hashes, diagrams, read progress, terminal, native transitions and fallback. Compare new screenshots to Phase 1 in a separate folder. Record unresolved gates honestly. End here for Phase 2.

## Phase 3 · Evidence and content

- Update `src/data/profile.ts` and role consumers including `src/pages/index.astro`, `about.astro`, `src/layouts/Notebook.astro` and `src/pages/og/[card].png.ts`. Follow [voice and order](01-DESIGN-SYSTEM.md#voice-and-information-architecture). Retain the exact contact values and résumé selection. Keep private editorial notes out of JSON.
- In `src/content.config.ts` preserve existing MDX compatibility. Keep `home` as the featured flag, validate unique two-digit order across entries in a shared build helper such as `src/lib/projects.ts`, and decouple optional diagrams from mandatory case content. Validate preview files, nonempty alt, supported link schemes, evidence method and safe slugs. Keep four-node validation for existing diagrams. Check actual IDs and cross-references.
- Add `src/content/projects/promptdiet.mdx` and `regongches.mdx` only with verified contributions, dates and links. Retain `openprep.mdx` and `comsatsprephub.mdx`, move `edulearn.mdx` to secondary with a direct link, and keep `hotel-management-system.mdx`. Confirm ledger name and scope before creating a slug. If details remain incomplete, use a verified short mention without a fabricated route.
- Align sorting and derived counts in index, layout, `projects/[slug].astro` and `notebook.json.ts`. Keep sitemap, OG, palette, terminal and next-case generation collection-driven. Review `ProjectEvidence.astro` and `EvidenceCount.astro` for missing proof and metric-free layouts.

**Exit** · For N published case studies expect N+4 HTML pages including 404, N+3 canonical/sitemap/OG destinations and N notebook projects. Check all anchors and disclosures. No invented numbers, imagery, authorship or dead links. Missing proof remains a documented gap.

## Phase 4 · Home, navigation and contact

Implement the specified composition in `src/pages/index.astro`, `src/layouts/Notebook.astro`, `src/components/ProjectPreview.astro`, `Attention.astro`, `Contact.astro`, `MorphIcon.astro` and scoped styles. Introduce a dedicated project list item only if it reduces duplication. Retain stable IDs and move the attention demo and original sentence together. Keep the four primary links and a visible secondary list. Use actual paired media from `public/media/` or honest text alternatives. Scope decorative SVG definitions to pages that need them.

**Exit** · At 360 × 800 the first featured name and decision are visible. At 1440 × 900 its evidence is visible. A visitor can reach work, contact, résumé, and all cases without palette or JS. No mobile clipping, accidental stacked click targets or decorative movement on inert items. Exercise both contact branches with mocks only.

## Phase 5 · Cases and supporting pages

Update `src/pages/projects/[slug].astro`, `src/components/Architecture.astro`, `ProjectEvidence.astro`, `ProjectPreview.astro`, `src/pages/about.astro`, `colophon.astro` and `404.astro`. Bring role, decision and artifact forward. Preserve H2 hashes, contents, progress, native details, next link, credits and evidence fallback. Align `src/pages/og/[card].png.ts`, metadata and `public/favicon.svg` with the new design. Check longest names for overflow. Keep the existing video by default. Compare source, footage, poster, description and dimensions before proposing edits to `showreel/src/theme.ts` or `ShowreelComposition.tsx`. Use a separate output path for an approved future render.

**Exit** · Every page supports both themes, keyboard, no-JS reading, reduced effects and narrow screens. Verify cropped media and alt text. No autoplay or unsolicited video transfer. OG cards are distinct, legible and correctly sized. The 404 returns 404.

## Phase 6 · QA and handoff

Run the full Phase 2 matrix on the final collection and apply all [performance gates](01-DESIGN-SYSTEM.md#motion-accessibility-and-performance-gates). Add actual Safari/WebKit, Firefox, physical Android and iOS, assistive technology and slow-network testing where available. Check PDF preference in an isolated fixture build without touching the real résumé. Verify rejected and successful mock contact paths, disabled analytics default, read-only WebMCP behavior, navigation history, sitemap/robots/OG, permanent legacy URLs and absence of broken assets. Document any missing environment or real-device evidence.

Update `README.md`, `MOTION-MATERIALS.md` and `03-PROGRESS.md` with the actual commands, environment, before/after tables and outstanding issues. Preserve historical context in earlier reports. Review Git diff and unrelated changes. No push or deployment without a separate request.
