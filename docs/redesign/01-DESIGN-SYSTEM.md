# 01 · Design direction and system

**Phase 6 verified · 12 December 2026.** [Evidence](00-AUDIT.md) · [Implementation](02-ROADMAP.md) · [Progress](03-PROGRESS.md) · [Motion & showreel](06-MOTION-AND-SHOWREEL.md) · [Final QA](07-FINAL-QA.md) · [Maintenance](08-MAINTENANCE-GUIDE.md)

## A portfolio of engineering decisions

A recruiter should find Mushtaq’s name, role, student status, availability and first proof of work within one phone screen. An engineer should be able to follow a decision into implementation and limitations. A designer should see deliberate type, image selection, spacing and credit.

| Concept | Composition | Originality | Usability | Complexity | Expected performance | Fit |
|---|---|---|---|---|---|---|
| **Field Notes** · editorial engineering with spatial glass | Slate page, restrained serif name, small figure numbers, annotated product views, fine rules and a single floating control layer. Light edition on limestone. | High. Connects personal field notes with actual interfaces. | High. Work and plain links come first. | Medium. Requires curated media and strict surface boundaries. | High potential with static HTML and a single optional blur. | Strongest balance of student voice, AI, frontend and graphic craft. |
| **The Observatory** · spatial instrument | Dark instrument panel, interactive attention plot as the opening image, translucent explorer and selectable project specimens. Light version resembles a drafting lightbox. | High when a real experiment drives the interface. | Medium. Discovery and touch input need more explanation. | High. State, keyboard and input parity for multiple controls. | Highest risk. More interaction, layering and rendering work. | Strong creative technology signal. Repeats the present problem of the demo preceding the work. |
| **Section Drawings** · architectural minimalism | Black and warm white, asymmetric typographic index, line drawings and broad documentary crops. One vertical margin for dates and credits. | Medium to high. Depends on distinctive imagery. | High. Fast scanning and direct navigation. | Low for layout, medium for illustration. | Best. Almost entirely static. | Strong for design and commerce. Harder to show AI behavior without interactive examples. |

**Choose Field Notes.** Keep the notebook’s specificity and borrow the architectural direction’s alignment. Reserve the observatory treatment for an optional demonstration. A recurring figure number aligns the project, its decision and its caption, for example “02 / OpenPrep” beside “Where the mock exam resumes”. Use the same alignment in About for Skardu → Karachi → Islamabad. Let mountain shade, pale stone and apricot inform tone. Give actual regional craft photography its own credited place in ReGongches. Avoid decorative borrowed patterns, invented geographic coordinates or a generic mountain hero.

### Research translated into decisions

- [Linear](https://linear.app/) brings work surfaces into the product story. Show an interface doing a specific job and caption the decision behind it.
- [Vercel](https://vercel.com/) organizes many technical paths. Use that clarity for short navigation and source/demo distinctions. Avoid repeating conversion prompts.
- [Raycast](https://www.raycast.com/) makes commands discoverable. Expose search as an optional shortcut with a visible name and platform-appropriate hint.
- [Apple’s materials guidance](https://developer.apple.com/design/human-interface-guidelines/materials) uses depth to clarify foreground controls. Keep reading surfaces opaque. [Distill’s t-SNE article](https://distill.pub/2016/misread-tsne/) connects an interactive figure to a written question. Put the attention demo beside the claim it explains.

## Voice and information architecture

Phase 3 applies Field Notes to the shared shell and Home. See the [homepage guide](04-HOMEPAGE.md) for the source map, constraints and captures. The case-study proposals below remain for Phase 4.

Use “Mushtaq Ahmad” publicly and “Mushtaq Ahmad Saqi” for full attribution. Primary role **Frontend Engineer and Applied AI Developer**. Pair it with “BS Artificial Intelligence undergraduate at COMSATS University Islamabad.” Keep the 3.60/4.00 CGPA with education. Use first person for individual decisions and “we” for team outcomes. Keep lab hypotheses separate from results. Avoid superlatives and unsourced impact.

**Homepage reading order**

1. Sticky MA wordmark, Home, Work, About, Contact, theme and commands. At 42rem and below the monogram is the Home link. Preserve an underline as well as a color change for the current destination. The command shortcut becomes a named icon on small screens and touch devices.
2. Set the name in Instrument Serif with an apricot italic surname. Use Inter for the role and a first-person introduction. Keep student status and internships visible. Use Selected work and the real résumé, with a showreel link and Islamabad time below the contour drawing. Each theme has a static ridge drawing generated from the same curves. This abstract reference to Skardu has no geographic data.
3. Order six projects once by their two-digit MDX number. Feature PromptDiet, OpenPrep, COMSATSPrepHub and ReGongches, then link EduLearn and Hotel. Each primary title covers its row with a separate focusable source or live link. The build-log figure is a repository fixture. Keep units, source and example scope explicit. Use the actual website captures unchanged in both themes.
4. Present the on-demand reel with its description. Follow with the portrait, Skardu → Karachi → Islamabad story and the experience list. Include course, internship, track, founding work, student leadership and degree. Link to About for the longer story.
5. How I work links to specific case decisions. The lab retains the original attention sentence, labeled example weights, keyboard selection and a disclosure per experiment. Keep the distinction between hypotheses and results.
6. End with internship scope, email and copy button, GitHub, LinkedIn, résumé and the working contact form. Preserve build-time Formspree selection and email draft recovery. The footer provides navigation, external profiles, Colophon and a return link.

Keep [email](mailto:mushtaqahmedsaqi1234@gmail.com), [GitHub](https://github.com/MushtaqAhmadSaqi) and [LinkedIn](https://www.linkedin.com/in/mushtaqahmad12/) in profile data. Maintain the current build-time résumé fallback in every location.

## Color and material specification

Ink (Obsidian Glass) and Paper (Frosted Alabaster) use the exact values below. `src/lib/themes.ts` emits semantic custom properties into the shared head at build time. The same typed source feeds theme metadata, Colophon and static Ink share cards. `src/lib/contrast.ts` checks solid and composite colors. The roles are available without hydration. Keep hex values there and derived materials in `src/styles/tokens.css`.

The pre-paint bootstrap reads notebook-theme (ink/paper), then mushtaq_portfolio_theme_v2 or mushtaq_portfolio_theme (dark/light). Without a saved value CSS follows OS light preference with Ink as the base. Commands observe system changes, persist explicit choices where storage is available and update both browser theme-color tags. Storage failure leaves the current tab usable.

CSS roles in table order are `--bg-canvas`, `--surface-1`, `--surface-raised`, `--text-primary`, `--text-secondary`, `--rule`, `--control-line`, `--accent`, `--accent-hover`, `--on-accent`, `--focus`, `--status-success` and `--status-error`. Use `--text-muted` for secondary metadata, `--accent-cool` for complementary glacier details, `--state-hover` and `--state-selected` for navigation, and `--accent-active` for a pressed action. Use `--focus` for the 2 px outline with 3 px default offset.

| Semantic role | Ink | Paper | Use |
|---|---|---|---|
| Canvas | #101619 | #F7F5EF | Full page |
| Inset | #182125 | #EDEFEA | Code and figures |
| Raised | #202B30 | #FFFFFC | Solid dialog, floating controls |
| Text | #F5F3EB | #152125 | Headings, reading, navigation |
| Secondary | #B5C3C5 | #465C61 | Captions, dates, supporting copy |
| Rule | #354348 | #D2D9D5 | Decorative separators only |
| Control edge | #84969A | #677B7F | Required boundaries |
| Accent | #F6AE77 | #933E16 | Active links and single primary action |
| Accent hover | #FFC799 | #75300E | Also underline links |
| On accent | #20160E | #FFFFFC | Label on opaque accent |
| Focus | #99DCDD | #00666B | Offset focus ring |
| Success | #8CD4A4 | #256342 | With words or icon |
| Error | #FFA598 | #A42930 | With specific recovery text |

Calculated using WCAG relative luminance. Ink/Paper text on canvas **16.42 / 15.09**, secondary **10.06 / 6.50**, accent **9.77 / 6.55**, button label on accent **9.50 / 7.13**. At 94% raised tint over white for Ink and black for Paper, rounded sRGB composites are #2D383C and #F0F0ED. Secondary contrast is **6.64 / 6.21**, control edge **3.91 / 3.90**. The /colophon tables show the minimum across canvas, inset and raised, then extreme glass backdrops. Arithmetic alone cannot verify complex image overlays.

| Layer | Recipe | Boundary |
|---|---|---|
| Page | Canvas and 1 px decorative rules, no shadow | Reading, projects, notes, timeline, metadata |
| Figure | Opaque inset or raw image, 0–6 px radius, caption outside | Group a real artifact. Avoid nested frames. |
| Controls | Solid, 6 px radius and 1 px edge. Dialog 12 px radius with one soft shadow and scrim at 60% opacity. | Open fully usable on the first paint. Never depend on a filter to signal state. |
| Optional glass | Raised color at 94%, 1 px rim, maximum 8 px static blur on a bounded surface | One visible filtered layer at most. Prefer a scrolled toolbar. Keep palette solid until performance is proven. No stacked glass, animated blur or permanent lens. |

The five reusable levels are base canvas, raised solid, subtle tint, interactive glass and modal overlay. The solid branch is the default. Only the scrolled header has an 8 px backdrop blur. The lens is gated to an active fine pointer and an unscrolled header. The chip uses a 94% tint without blur. The main action has an opaque accent fill with a 3 px specular edge. The native palette uses a raised fill, 60% scrim and no backdrop filter. Do not nest filters. Reduced transparency, higher contrast and forced colors suppress decorative surfaces. Forced selection uses system Highlight and HighlightText. Preserve an offset around focus on filled controls.

## Type, rhythm and responsive layout

Instrument Serif 400 regular and italic for editorial headings, Inter variable 400/500/600 for UI, prose and technical titles, JetBrains Mono 400 for dates, tags, figures, code and shortcuts. Numerals use tabular spacing. The metric wrapper reserves the final text width during its existing counter and exposes a static accessible value. Latin WOFF2 files use swap with Georgia, system-ui and ui-monospace fallbacks. Regular serif, Inter and mono are preloaded throughout. Italic is preloaded only on Home. Keep each additional face justified by measured usage.

| Role | Phone → desktop | Line height | Treatment |
|---|---|---|---|
| Home name | 48 → 101.6 px | 1 | Serif, −0.035em, italic surname |
| Section | 30 → 44 px | 1.12 | Serif, −0.01em |
| Featured project | 27.2 → 38 px | 1.18 | Inter 600, −0.015em |
| Page lead | 19 → 24 px | 1.6 | Inter 400 |
| Prose | 17 → 18 px | 1.6 | Inter 400, 60–68ch |
| UI / figure notes | 15–16 / 13–14 px | 1.45 / 1.6 | Inter and JetBrains Mono |

Implemented in rem with clamp(). Page titles are 42–68 px and case H1s use Inter at 30–60 px. Allow long names and enlarged text to reflow without clipped masks. Use a 4 px base, spacing 4/8/12/16/20/24/32/48/64/96. Reserve 2 px for optical offsets. Label to value 4–8, paragraph gap 16, figure to caption 8, row padding 24–40, section separation 48–96. Do not compensate for poor hierarchy with blank screens.

The reusable `.editorial-grid` uses `--columns` and `--grid-gap`. Existing page-specific grids retain their own spans until composition work. The .shell caps content at 75rem, `--gutter` accounts for both side safe areas, and top/bottom insets protect navigation and feedback. Use `--panel-padding` (16–24 px) inside enclosed surfaces and `--section-space` (48–96 px) for large breaks. Radii are 4 px for tags, 6 px for controls/figures and 12 px for overlays.

| Width | Grid and gutters | Current composition |
|---|---|---|
| 320–639 | 4 columns, 16 px outer, 12 px gaps | Stacked reading. Mobile work uses the full width for the ordinal, introduction and figure. Search icon replaces key hint. |
| 640–1023 | 8 columns, 24 px outer, 20 px gaps | Intro stacks below 768 px, then uses adjacent text and relief columns. Case contents become inline below 768 px. |
| ≥1024 | 12 columns in max 1200 px, ≥32 px outer, 24 px gaps | Intro uses two equal columns. Work alternates 5:7 and 7:5. Cases use a 1:3 rail and story. |

Keep visual and DOM order aligned. If the navigation exceeds its space, move secondary tools to a second row or accessible disclosure before shrinking targets. Avoid hover-only routes. Keep focus rings clear of sticky boundaries and status messages.

## Component and story rules

Use native elements in Astro. A layout owns position, width, stacking and responsive behavior. A surface owns fill, edge and shadow. A control owns focus, state, accessible name and activation. Animation hooks enhance an already usable element. Transition existing primitives behind their current props before changing consumers. Prefer a figure with caption, metadata list, native button, link and dialog over a new generic card API.

### Shared component contracts in Phase 2

| Existing interface | Implementation and usage |
|---|---|
| BrutalTag | index → `.figure-index` with a short rule, tag → `.tech-tag`, card → `.note-item`. Static content has no press or hover motion. |
| ClayCard | `.static-panel` for empty states and small illustrated badges. Keep status live regions and hidden behavior. |
| NeuControl | switch → `.icon-toggle`, keycap → `.key-hint` with a real button when interactive. Preserve accessible labels, pressed state where applicable and keyboard shortcuts. |
| GlassSurface | header, chip, toast or modal. The owner positions the element. The specular option draws a fixed rim, independent of pointer tracking. |
| LiquidGlass | The CTA uses `.button.interactive-glass` and an actual anchor or button. The lens retains the illustration’s local optical filter and accessible token selector. |
| SpotlightCard | `.preview-frame` with optional edge light. Preserve the shared preview slug. A stretched project link covers the preview. Keep other controls outside this hit area. |
| Buttons and links | Use `.button-solid`, `.button-quiet`, `.icon-button` and `.text-link` on native elements. Icon-only buttons require a name. Use disabled for unavailable buttons and aria-busy during submission. |
| Sections and metrics | `.ruled-section` and `.section-heading` define section breaks. Use EvidenceCount for inline integers and ProjectEvidence for measured data with source/method. |
| Navigation and dialog | Keep skip link, theme and commands visible without hover. Use `createModal` (`src/scripts/modal.ts`) with a pre-laid-out native `<dialog>` (`visibility: hidden`, `inert` when closed, `dialog.show()` + `.modal-scrim` when open), synchronous target focus, landmark `aria-hidden` scoping, and deferred closed-state reset. Filter directly without row measurements. |

### Story rules for later phases

Each case opens with an outcome, author role and teammate credit, plus a live or source link. Place the first artifact before an extended stack. Lead into the human constraint, the choice, a rejected alternative when documented, how it works, evidence and limitations, then the next question. Keep stable heading IDs, next-case navigation, progress and native details. If evidence is missing, describe the behavior and how to verify it.

| Study | Lead decision | Desired evidence, pending unless already present |
|---|---|---|
| PromptDiet | Which input can shrink without losing diagnostic context? | One sanitized fixture pair, exact method and tokenizer, retained error line and volatile prefix marker. Distinguish token, byte and line counts. |
| OpenPrep | What survives a network interruption during a mock? | Current track screenshot plus a documented local state/recovery sequence. Credit Mehdi Ali Qoli. |
| COMSATSPrepHub | What happens when Gemini returns unusable data? | Existing quiz interface plus validation, retry and quota flow. Label any illustrative example. |
| ReGongches | How does a shopper inspect the craft and choose an item? | Cleared product detail images and theme decisions. Credit makers and photography where known. No invented cultural motifs or sales data. |

Secondary work gets one decision each, such as seeking to a lecture note or comparing in-memory bookings to persistent ones. Verify ledger naming and demo boundaries first. For Graphics Co-Head work, include only cleared pieces with credits. Never substitute mock dashboards for screenshots.

## Motion, accessibility and performance gates

- `src/scripts/motion-tokens.ts` defines `instant: 100`, `fast: 140`, `base: 200`, `slow: 280` and `scene: 420` ms. `src/lib/spring-css.ts` emits `--dur-*` and feature-gated sampled `press` (140 ms), `snappy` (200 ms) and `smooth` (280 ms) curves, paired with `--ease-out`, `--ease-in`, `--ease-in-out` and `--ease-editorial`. Entrances travel 4 px, stagger 35 ms, control lift 1 px. `HomeIntro` pairs the static `ridge-[theme].svg` with an idle-loaded `hero-ridge.ts` canvas probe/ripple that halts `rAF` at rest and honors reduced motion, forced colors and `saveData`. Keep the 16-second Showreel on demand via Theater Mode (`#showreel-dialog`). See [06-MOTION-AND-SHOWREEL.md](06-MOTION-AND-SHOWREEL.md).
- Target [WCAG 2.2 AA](https://www.w3.org/TR/WCAG22/). Normal text ≥4.5:1, large text and essential non-text ≥3:1. Aim for 44 × 44 CSS px interactive targets, visible 2 px offset focus, skip link, labels and status announcements. Test 320 px, 200% text and 400% zoom reflow, keyboard and screen reader, touch, forced colors, reduced motion/transparency, no JS and blocked storage. Preserve captions, alternatives and the reel description.
- Keep paired 540/1080 AVIF and WebP with explicit dimensions, accurate sizes, descriptive alt and task-specific captions (`fetchpriority="high"` on eager case covers and About portrait). Prefer legible crops. Load below-fold imagery lazily and prioritize only the real LCP candidate. Never recolor product UI to fit a theme. Reserve aspect ratios. Keep the 16 s `1440×810` video on demand. Regenerate OG from verified copy, and align `public/favicon.svg` with Obsidian Glass (`#101619` + `#f6ae77`).

| Proposed budget | How to evaluate |
|---|---|
| Home initial JS ≤10 kB gzip, conditional pointer ≤5 kB, shared CSS ≤14 kB gzip | Same build accounting as audit. Track conditional WebMCP and opt-in analytics separately. Decimal kB. |
| Fonts ≤120 kB total, aim ≤90 kB initially. First viewport ≤300 kB transferred cold | Confirm used faces and waterfall. A single 1080 AVIF ≤100 kB, phone ≤45 kB. No MP4 request before user intent. |
| Mobile Lighthouse ≥95 per category, LCP <1.8 s, CLS <0.05, TBT ≤200 ms | Median of three cold production-preview runs per Home, lead case, OpenPrep and About. Report every miss and environment. |
| 4× CPU palette opening/closing and keyboard input ≤150 ms p75 per input class, target 60 FPS, p95 interval ≤20 ms | At least 10 samples per class per device profile. Report maxima and cadence separately, no unexplained >50 ms gaps. Include cold versus warm. Field INP goal ≤200 ms p75 if available. |

These are acceptance targets. Consult [the progress log](03-PROGRESS.md) for measurements, misses and pending checks.

## Phase 5 interaction contract

The motion source is `src/scripts/motion-tokens.ts`. Press feedback uses 100 ms, hover and dismiss 140 ms, standard actions 200 ms, preview and page fades 280 ms, and shared media or editorial entrances 420 ms. Keep motion subordinate to legible content. Never require travel or hover for discovery.

- The SVG ridge is the initial artwork. Reveal the interactive button only after a working canvas exists. A stationary probe must stop drawing, including during keyboard focus. Avoid automatic looping.
- One dialog owns focus. Move focus inside before hiding background landmarks. On dismissal restore background access, stop playback and return to the trigger. Preserve the complete player, including controls, in fullscreen.
- Use native document navigation and scoped transition names. Keep observers when the browser freezes a cached document. Dispose resources on permanent departure.
- Preserve solid surfaces, keyboard outlines, native disclosures and the media description when effects are unavailable. Test both themes, motion and transparency reductions, forced colors, data saving, keyboard, touch and failed media.
- The Phase 5 palette target is below 100 ms p75, with 50 ms as a stretch. Keep input delay, processing, presentation, long tasks and frame gaps separate. See [motion measurements](06-MOTION-AND-SHOWREEL.md) for lab conditions and exceptions.
