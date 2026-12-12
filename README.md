# The Lab Notebook

Mushtaq Ahmad’s portfolio, built with Astro, MDX, TypeScript and CSS. Home, About, Colophon and each case study ship as static HTML. The browser adds the command palette, theme switch and optional enhancements.

## Local development

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
npm run typecheck
npm run build
npm run preview
```

## Content

- Case studies and their diagrams live in `src/content/projects/`. Frontmatter is validated by `src/content.config.ts`. Edit the MDX body for narrative changes.
- Identity, contact links, availability, Lab notes and timeline are in `src/data/profile.ts`.
- Screenshots use paired AVIF and WebP files in `public/media/`. The project previews use a 1080 × 680 canvas. Home and About share the on-demand 16-second showreel (`1440×810`).
- Drop a text-accessible résumé at `public/resume.pdf` and rebuild. Until then, the portfolio links to the existing résumé as an optimized image.
- The design tokens and contrast ratios are documented at `/colophon`.

## Contact and analytics

Copy `.env.example` to `.env` for local configuration. Set `PUBLIC_FORMSPREE_ID` to the form’s public ID. With no ID, submission opens an email draft. With an ID, the site can post to Formspree and retains an email option.

For Vercel Web Analytics, enable Web Analytics in the Vercel project and set `PUBLIC_ENABLE_ANALYTICS=true` before building. The site uses the existing Vercel URL for canonical URLs, the sitemap and share images. Update `astro.config.mjs` if that domain changes.

## Showreel

Playback uses the checked-in H.264 file. To edit or re-render it, install the standalone Remotion dependencies first.

```sh
npm --prefix showreel install
npm run render:showreel
```

- [Audit, design decisions, migration, and QA](PORTFOLIO-REBUILD.md)
- [Final QA report (Phase 6)](docs/redesign/07-FINAL-QA.md)
- [Maintenance guide](docs/redesign/08-MAINTENANCE-GUIDE.md)
