import React, { Suspense, lazy } from 'react';
import type { SiteContent, ThemeMode } from '../types';

const HeroCanvas3D = lazy(() => import('./HeroCanvas3D'));

interface HeroProps {
  hero: SiteContent['hero'];
  theme: ThemeMode;
  onOpenShowreel: () => void;
}

export const Hero: React.FC<HeroProps> = ({ hero, theme, onOpenShowreel }) => {
  return (
    <section
      id="top"
      className="hero-stage"
      data-xray-label="HERO // 100dvh · Three.js WebGL2"
    >
      <Suspense fallback={null}>
        <HeroCanvas3D theme={theme} />
      </Suspense>
      <div className="hero-scrim" aria-hidden="true" />

      <div className="container hero-content">
        <h1 className="hero-headline">
          {hero.headlinePrefix}
          <span className="hero-headline-accent">{hero.headlineHighlight}</span>
          {hero.headlineSuffix}
        </h1>

        <div className="hero-bottom-row">
          <p className="hero-lead">
            {hero.positioning} {hero.currentStatus.primary}.
          </p>

          <div className="hero-actions">
            <a href={hero.ctas.primary.href} className="btn-primary">
              {hero.ctas.primary.label}
            </a>
            <button
              type="button"
              className="btn-secondary"
              onClick={onOpenShowreel}
            >
              Play showreel (14s)
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
