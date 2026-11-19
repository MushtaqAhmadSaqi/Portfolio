export type ThemeMode = 'dark' | 'light' | 'xray';

export type ProjectCategory = 'ALL' | 'WEB' | 'AI' | 'SYSTEMS';

export type SummaryPerspective = 'recruiter' | 'engineer';

export interface ArchNode {
  id: string;
  label: string;
  sublabel: string;
  layer: 'client' | 'edge' | 'data' | 'ai' | 'desktop';
  x: number;
  y: number;
  detail: string;
}

export interface ArchEdge {
  from: string;
  to: string;
  label: string;
}

export interface ProjectCaseStudy {
  readingTime: string;
  summary: string;
  recruiterTldr: string;
  engineerDeepDive: string;
  problem: string;
  approach: string;
  whatIBuilt: string[];
  hardestChallenge: string;
  whatILearned: string;
  whatIdDoDifferently: string;
}

export interface ProjectItem {
  slug: string;
  category: Exclude<ProjectCategory, 'ALL'>;
  indexNumber: string;
  featured: boolean;
  title: string;
  subtitle: string;
  oneLiner: string;
  role: string;
  period: string;
  status: string;
  metrics: string;
  marginNote: string;
  techTags: string[];
  links: {
    live: string;
    github: string;
    secondaryGithub?: string;
  };
  architecturePreview: {
    caption: string;
    nodes: string[];
  };
  architectureDiagram: {
    viewBox: string;
    nodes: ArchNode[];
    edges: ArchEdge[];
  };
  caseStudy: ProjectCaseStudy;
}

export interface TechTooltipMeta {
  name: string;
  category: string;
  roleInStack: string;
  usedIn: string[];
}

export interface StatItem {
  id: string;
  value: number;
  suffix: string;
  decimals: number;
  label: string;
  subtext: string;
  tag: string;
}

export interface LabLogEntry {
  id: string;
  date: string;
  category: string;
  title: string;
  summary: string;
  tags: string[];
  metric: string;
}

export interface ToolboxItem {
  name: string;
  context: string;
}

export interface ToolboxTier {
  tier: string;
  subtitle: string;
  items: ToolboxItem[];
}

export interface ProcessStep {
  step: string;
  title: string;
  tagline: string;
  description: string;
  deliverables: string[];
}

export interface SiteContent {
  meta: {
    notebookCode: string;
    name: string;
    fullName: string;
    location: string;
    hometown: string;
    timezone: string;
    lastUpdated: string;
    email: string;
    phone: string;
    resumeUrl: string;
    formspreeEndpoint: string;
    socials: {
      github: string;
      linkedin: string;
      openprep: string;
      comsatsprephub: string;
    };
  };
  hero: {
    stamp: string;
    headlinePrefix: string;
    headlineHighlight: string;
    headlineSuffix: string;
    positioning: string;
    currentStatus: {
      badge: string;
      primary: string;
      items: { label: string; text: string }[];
    };
    ctas: {
      primary: { label: string; href: string };
      secondary: { label: string; href: string };
    };
  };
  stats: StatItem[];
  projects: ProjectItem[];
  techMeta: Record<string, TechTooltipMeta>;
  labLog: LabLogEntry[];
  toolbox: ToolboxTier[];
  about: {
    heading: string;
    photoCaption: string;
    storyParagraphs: string[];
    humanDetails: { label: string; text: string }[];
  };
  process: ProcessStep[];
  contact: {
    stamp: string;
    heading: string;
    subtext: string;
    availabilityNote: string;
  };
}

export interface BrowserCapabilities {
  webgl2: boolean;
  viewTransitions: boolean;
  anchorPositioning: boolean;
  scrollDriven: boolean;
  popoverApi: boolean;
  webMcp: boolean;
  onDeviceAi: boolean;
}

export interface TelemetryMetrics {
  fps: number;
  viewportWidth: number;
  viewportHeight: number;
  lcpMs: number | null;
  cls: number;
  inpMs: number | null;
}
