import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { siteContent } from './data/content';
import type { ProjectCategory, ProjectItem, ThemeMode } from './types';
import { registerWebMcpTools } from './utils/webmcp';
import { runViewTransition } from './utils/viewTransition';
import { useScrollFallback } from './hooks/useScrollFallback';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { StatsLedger } from './components/StatsLedger';
import { SelectedWork } from './components/SelectedWork';
import { ProjectQuickViewDrawer } from './components/ProjectQuickViewDrawer';
import {
  AboutSection,
  ContactSection,
  Footer,
  LabLogSection,
  ProcessSection,
  ToolboxSection,
} from './components/EditorialSections';
import { TelemetryHud } from './components/TelemetryHud';

const CaseStudyView = lazy(() =>
  import('./components/CaseStudyView').then((m) => ({ default: m.CaseStudyView }))
);
const CommandPalette = lazy(() => import('./components/CommandPalette'));
const ShowreelModal = lazy(() => import('./components/ShowreelModal'));

type RouteState = { view: 'home'; slug: null } | { view: 'case-study'; slug: string };

function readInitialTheme(): ThemeMode {
  try {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'dark' || attr === 'light' || attr === 'xray') return attr;
  } catch {
    // Ignore
  }
  return 'dark';
}

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(readInitialTheme);
  const [route, setRoute] = useState<RouteState>({ view: 'home', slug: null });
  const [activeCategory, setActiveCategory] = useState<ProjectCategory>('ALL');
  const [quickViewProject, setQuickViewProject] = useState<ProjectItem | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [showreelOpen, setShowreelOpen] = useState(false);
  const [webMcpNative, setWebMcpNative] = useState(false);

  useScrollFallback(route.view);

  // Apply 3-mode theme + persist
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute(
        'content',
        theme === 'light' ? '#F5F4F0' : theme === 'xray' ? '#06142E' : '#09090B'
      );
    }
    try {
      localStorage.setItem('mushtaq_portfolio_theme_v2', theme);
    } catch {
      // Ignore storage failures
    }
  }, [theme]);

  // Register WebMCP client tools + DevTools greeting
  useEffect(() => {
    const res = registerWebMcpTools();
    setWebMcpNative(res.nativeApiAvailable);

    console.log(
      '%c MUSHTAQ AHMAD // ENGINEERING PORTFOLIO v2 ',
      'background: #FF4D1C; color: #09090B; font-family: monospace; font-weight: 700; padding: 4px 8px;'
    );
    console.log(
      `Inspecting DevTools? Try Shift+X for Blueprint X-Ray Mode, Cmd/Ctrl+K for the terminal, or window.__WEBMCP_TOOLS__ (${res.toolCount} registered tools).`
    );
  }, []);

  // Global keyboard shortcuts: Cmd/Ctrl+K (Command Palette) & Shift+X (Blueprint X-Ray Mode)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
        return;
      }
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.shiftKey && e.key.toLowerCase() === 'x') {
        e.preventDefault();
        runViewTransition(
          () => setTheme((prev) => (prev === 'xray' ? 'dark' : 'xray')),
          ['theme-switch']
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync URL hash/pathname
  useEffect(() => {
    const syncRoute = () => {
      const hash = window.location.hash;
      const path = window.location.pathname;
      const slug = hash.startsWith('#/projects/')
        ? hash.replace('#/projects/', '').trim()
        : path.startsWith('/projects/')
          ? path.replace('/projects/', '').replace(/\/$/, '').trim()
          : '';

      if (slug && siteContent.projects.some((p) => p.slug === slug)) {
        setRoute({ view: 'case-study', slug });
      } else {
        setRoute({ view: 'home', slug: null });
      }
    };

    syncRoute();
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const handleSelectTheme = useCallback((next: ThemeMode) => {
    runViewTransition(() => setTheme(next), ['theme-switch']);
  }, []);

  const openCaseStudy = useCallback((slug: string) => {
    runViewTransition(() => {
      setRoute({ view: 'case-study', slug });
    }, ['nav-forward']);
    try {
      window.history.pushState({}, '', `#/projects/${slug}`);
    } catch {
      // Ignore
    }
  }, []);

  const navigateHome = useCallback((anchor = '#top') => {
    runViewTransition(() => {
      setRoute({ view: 'home', slug: null });
    }, ['nav-back']);
    try {
      window.history.pushState({}, '', anchor.startsWith('#') ? anchor : '#top');
    } catch {
      // Ignore
    }
    setTimeout(() => {
      if (anchor === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        document.querySelector(anchor)?.scrollIntoView({ behavior: 'smooth' });
      }
    }, 50);
  }, []);

  const activeProject =
    route.view === 'case-study'
      ? siteContent.projects.find((p) => p.slug === route.slug) ?? null
      : null;

  return (
    <div className="site-shell">
      <div className="scroll-progress-bar" aria-hidden="true" />

      <Navbar
        name={siteContent.meta.name}
        theme={theme}
        onSelectTheme={handleSelectTheme}
        onNavigateHome={navigateHome}
        onOpenCommandPalette={() => setCmdOpen(true)}
        onOpenShowreel={() => setShowreelOpen(true)}
      />

      <main id="main-content">
        {route.view === 'home' ? (
          <>
            <Hero
              hero={siteContent.hero}
              theme={theme}
              onOpenShowreel={() => setShowreelOpen(true)}
            />
            <StatsLedger stats={siteContent.stats} />
            <SelectedWork
              projects={siteContent.projects}
              techMeta={siteContent.techMeta}
              activeCategory={activeCategory}
              onChangeCategory={setActiveCategory}
              onQuickView={setQuickViewProject}
              onOpenCaseStudy={openCaseStudy}
            />
            <LabLogSection entries={siteContent.labLog} />
            <ToolboxSection toolbox={siteContent.toolbox} />
            <AboutSection about={siteContent.about} name={siteContent.meta.name} />
            <ProcessSection processList={siteContent.process} />
            <ContactSection contact={siteContent.contact} meta={siteContent.meta} />
          </>
        ) : activeProject ? (
          <Suspense fallback={<div className="container case-study-page">Loading case study…</div>}>
            <CaseStudyView
              project={activeProject}
              allProjects={siteContent.projects}
              techMeta={siteContent.techMeta}
              onBackHome={navigateHome}
              onSelectProject={openCaseStudy}
            />
          </Suspense>
        ) : null}
      </main>

      <Footer meta={siteContent.meta} webMcpNative={webMcpNative} />

      <ProjectQuickViewDrawer
        project={quickViewProject}
        techMeta={siteContent.techMeta}
        onClose={() => setQuickViewProject(null)}
        onOpenFullCaseStudy={openCaseStudy}
      />

      {cmdOpen ? (
        <Suspense fallback={null}>
          <CommandPalette
            open={cmdOpen}
            onClose={() => setCmdOpen(false)}
            content={siteContent}
            theme={theme}
            onSelectTheme={handleSelectTheme}
            onNavigate={navigateHome}
            onFilterCategory={setActiveCategory}
            onOpenProject={openCaseStudy}
            onOpenShowreel={() => setShowreelOpen(true)}
          />
        </Suspense>
      ) : null}

      {showreelOpen ? (
        <Suspense fallback={null}>
          <ShowreelModal
            open={showreelOpen}
            onClose={() => setShowreelOpen(false)}
            content={siteContent}
          />
        </Suspense>
      ) : null}

      <TelemetryHud />
    </div>
  );
}
