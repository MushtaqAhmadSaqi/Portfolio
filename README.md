# Mushtaq Ahmad — Engineering Portfolio (v2)

Upgraded React 19.3 + Vite 6 + TypeScript 5.8 + Three.js developer portfolio featuring native modern web platform showcases, a 3-mode theme engine (including Blueprint / X-Ray Wireframe inspection mode), interactive SVG system architecture diagrams, a `⌘K` Command Palette + Mini Terminal, WebMCP client tool registration, a Live Engineering Telemetry HUD, and a 14-second animated developer showreel.

## Local Setup & Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server
npm run dev

# 3. Typecheck & build for production
npm run build

# 4. Preview production build locally
npm run preview
```

## Optional: Re-Render Showreel via Remotion

A pre-rendered 14-second H.264 `public/showreel.mp4` and `public/showreel-poster.jpg` are already included, along with a 60fps procedural Canvas mode + `.webm` exporter inside the showreel modal. To re-render at 1080p directly from the Remotion composition (`showreel/`):

```bash
npm run render:showreel
```

## Deployment (Vercel / Netlify)

`vercel.json` is pre-configured for SPA case study routes (`/projects/:slug`). Connect the repository or run `npx vercel --prod` after `npm run build`.

## TODO Checklist

- `src/data/content.ts`: Replace `YOUR_FORM_ID` in `formspreeEndpoint` with your live Formspree form ID (currently falls back cleanly to `mailto:`).
- `src/data/content.ts`: Optional `[TODO: add detail]` markers are placed on projects where you can later add real p95 query latency, monthly active users, live EduLearn demo URL, or MongoDB index benchmark timings.
