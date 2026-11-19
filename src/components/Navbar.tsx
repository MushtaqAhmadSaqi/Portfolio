import React, { useEffect, useState } from 'react';
import type { ThemeMode } from '../types';

interface NavbarProps {
  name: string;
  theme: ThemeMode;
  onSelectTheme: (theme: ThemeMode) => void;
  onNavigateHome: (anchor?: string) => void;
  onOpenCommandPalette: () => void;
  onOpenShowreel: () => void;
}

const NAV_ITEMS = [
  { label: 'Work', href: '#work' },
  { label: 'Lab log', href: '#lab-log' },
  { label: 'Toolbox', href: '#toolbox' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
];

export const Navbar: React.FC<NavbarProps> = ({
  name,
  theme,
  onSelectTheme,
  onNavigateHome,
  onOpenCommandPalette,
  onOpenShowreel,
}) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileOpen(false);
    onNavigateHome(href);
  };

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}`}>
      <div className="container nav-inner">
        <button
          type="button"
          className="brand-wordmark"
          onClick={() => onNavigateHome('#top')}
          aria-label={`${name} — back to top`}
        >
          <span className="brand-accent-square" aria-hidden="true" />
          <span>{name}</span>
        </button>

        <nav className="nav-links" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="nav-link"
              onClick={(e) => handleLinkClick(e, item.href)}
            >
              {item.label}
            </a>
          ))}
          <button type="button" className="nav-link" onClick={onOpenShowreel}>
            Showreel
          </button>
        </nav>

        <div className="nav-controls">
          <div className="segmented-control" role="group" aria-label="Theme mode">
            {(['dark', 'light', 'xray'] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                className="segmented-option"
                aria-pressed={theme === mode}
                onClick={() => onSelectTheme(mode)}
                title={
                  mode === 'xray'
                    ? 'Blueprint / X-Ray Wireframe Mode (Shift+X)'
                    : `Switch to ${mode} mode`
                }
              >
                {mode === 'xray' ? 'X-Ray' : mode === 'dark' ? 'Dark' : 'Light'}
              </button>
            ))}
          </div>

          <button
            type="button"
            className="cmd-trigger"
            onClick={onOpenCommandPalette}
            aria-label="Open command palette and terminal"
          >
            <span>⌘K</span>
          </button>

          <button
            type="button"
            className="nav-mobile-toggle"
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? 'Close' : 'Menu'}
          </button>
        </div>
      </div>

      {mobileOpen ? (
        <div id="mobile-nav-drawer" className="mobile-nav-panel">
          <div className="container mobile-nav-list">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="nav-link"
                onClick={(e) => handleLinkClick(e, item.href)}
              >
                {item.label}
              </a>
            ))}
            <button
              type="button"
              className="nav-link"
              style={{ textAlign: 'left' }}
              onClick={() => {
                setMobileOpen(false);
                onOpenShowreel();
              }}
            >
              Play Showreel
            </button>
          </div>
        </div>
      ) : null}
    </header>
  );
};
