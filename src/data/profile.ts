import { existsSync } from 'node:fs';

const resume = existsSync('public/resume.pdf')
  ? { href: '/resume.pdf', label: 'View résumé', shortLabel: 'Résumé' }
  : { href: '/resume.webp', label: 'View résumé', shortLabel: 'Résumé' };

export const profile = {
  name: 'Mushtaq Ahmad',
  fullName: 'Mushtaq Ahmad Saqi',
  role: 'Frontend Engineer & Applied AI Developer',
  description:
    'Frontend engineer and AI undergraduate at COMSATS Islamabad. Co-founder of OpenPrep and creator of PromptDiet. Building practical AI tools and thoughtful web experiences.',
  shortBio:
    'I build thoughtful web experiences and practical AI tools. Currently studying Artificial Intelligence at COMSATS Islamabad and co-building OpenPrep.',
  email: 'mushtaqahmedsaqi1234@gmail.com',
  location: 'Islamabad, Pakistan',
  locationShort: 'ISLAMABAD, PK',
  timezone: 'UTC+5',
  availability: 'Open to internships',
  github: 'https://github.com/MushtaqAhmadSaqi',
  linkedin: 'https://www.linkedin.com/in/mushtaqahmad12/',
  resume,
  school: 'COMSATS University Islamabad',
  origin: 'Skardu, Gilgit-Baltistan',
  interests: ['Frontend engineering', 'Applied AI', 'Graphic design', 'Table tennis', 'Trekking'],
} as const;

export const journeyStops = [
  {
    id: 'skardu',
    index: '01',
    city: 'Skardu',
    region: 'Gilgit-Baltistan',
    coords: '35.29°N · 75.63°E',
    x: 68,
    y: 23,
    label: 'Origin',
    heading: 'Where I grew up.',
    body: 'Mountains, trekking, and the elevated terrain of Gilgit-Baltistan that inspires the contour visual language across this portfolio and informed my work on ReGongches.',
  },
  {
    id: 'karachi',
    index: '02',
    city: 'Karachi',
    region: 'Sindh',
    coords: '24.86°N · 67.00°E',
    x: 34,
    y: 79,
    label: 'Intermediate',
    heading: 'Intermediate studies.',
    body: 'Where I completed my intermediate education before preparing for medical entry tests and piecing together practice material from scattered PDFs.',
  },
  {
    id: 'islamabad',
    index: '03',
    city: 'Islamabad',
    region: 'Capital Territory',
    coords: '33.68°N · 73.04°E',
    x: 56,
    y: 34,
    label: 'Current',
    heading: 'AI & engineering.',
    body: 'Where I study Artificial Intelligence at COMSATS University Islamabad, co-build OpenPrep with Mehdi Ali Qoli, and design practical developer tools.',
  },
] as const;

export const approach = [
  {
    index: '01',
    title: 'Design for interruption.',
    text: 'I store OpenPrep quiz progress on the device so a student can recover a timed session after a network drop.',
    project: '/projects/openprep#key-decisions',
    link: 'OpenPrep session design',
    projectName: 'OpenPrep',
    steps: ['Student starts quiz', 'Answers saved locally', 'Connection interrupted', 'Session recovered'],
  },
  {
    index: '02',
    title: 'Check the model’s work.',
    text: 'I check four distinct choices and a valid answer index before a generated question reaches the screen.',
    project: '/projects/comsatsprephub#key-decisions',
    link: 'COMSATSPrepHub validation',
    projectName: 'COMSATSPrepHub',
    steps: ['Generated question', 'Parse JSON', 'Check 4 choices', 'Validate index 0–3', 'Display safely'],
  },
  {
    index: '03',
    title: 'Keep context close.',
    text: 'I tied EduLearn notes to the playback clock so a student can return directly to the explanation they saved.',
    project: '/projects/edulearn#key-decisions',
    link: 'EduLearn note design',
    projectName: 'EduLearn',
    steps: ['Video playback', 'Save note', 'Timestamp recorded', 'Return to explanation'],
  },
] as const;

export const lab = [
  {
    date: 'Oct 2026',
    topic: 'Classical ML',
    title: 'What survives the validation split?',
    hypothesis: 'A strong training score should hold up on unseen rows.',
    approach: 'Split the dataset and tracked performance across preprocessing and baseline model variants.',
    result: 'My validation score lagged. I traced feature leakage and studied how regularization affected the baseline.',
    lesson: 'Training accuracy without clean split hygiene can mask overfitting and leakage.',
  },
  {
    date: 'Jun–Jul 2026',
    topic: 'Applied AI',
    title: 'Can a model reply drive a quiz?',
    hypothesis: 'A schema could give the quiz UI predictable data.',
    approach: 'Requested structured JSON from Gemini and tested edge cases where fences or duplicate choices appeared.',
    result: 'I added a parser for fenced JSON and a fallback path for malformed questions.',
    lesson: 'Format validation belongs on the server boundary before generated text reaches UI state.',
    href: '/projects/comsatsprephub#approach',
    projectLabel: 'COMSATSPrepHub',
  },
  {
    date: 'Jan–Feb 2026',
    topic: 'Systems',
    title: 'The same booking domain, twice.',
    hypothesis: 'A Swing app and an API would expose different modeling problems.',
    approach: 'Modeled rooms, guests, bookings, and billing in Java Swing first, then rebuilt it in Express and MongoDB.',
    result: 'I built both versions and seeded 1,001 records to exercise availability, pagination and aggregation.',
    lesson: 'Separate writes for booking creation and room status need transaction boundaries under concurrency.',
    href: '/projects/hotel-management-system',
    projectLabel: 'Hotel Management System',
  },
  {
    date: 'Autumn 2025',
    topic: 'Coursework',
    title: 'Learning OOP through Swing.',
    hypothesis: 'A booking GUI would put class design and event handling to work.',
    approach: 'Structured inheritance and polymorphism around Room, Suite, Reservation, and Invoice classes.',
    result: 'I modeled rooms, suites and invoices and wired the booking flows by hand.',
    lesson: 'Keeping domain rules outside GUI event listeners makes reservation flows much easier to reason about.',
    href: '/projects/hotel-management-system#approach',
    projectLabel: 'Hotel Management System',
  },
] as const;

export const timeline = [
  {
    date: 'Oct 2026',
    kind: 'Course',
    title: 'GCI World AI Course',
    place: 'University of Tokyo · Matsuo & Iwasawa Lab',
    note: 'Python, data preprocessing and classical ML baselines.',
    tags: ['Python', 'Data preprocessing', 'Classical ML'],
    detail: 'Structured coursework focusing on preprocessing pipelines, validation splits, baseline modeling, and diagnosing overfitting and leakage.',
  },
  {
    date: 'Aug–Sep 2026',
    kind: 'Internship',
    title: 'Frontend Engineering Intern',
    place: 'Horquva LLC',
    note: 'Reusable React components and client-side data flows during an eight-week remote internship.',
    tags: ['React', 'JavaScript', 'Remote'],
    detail: 'Built modular React interface components, managed client-side data flows, and collaborated remotely across an eight-week internship cycle.',
  },
  {
    date: 'Aug–Sep 2026',
    kind: 'Internship',
    title: 'Backend Internship Track',
    place: 'FlyRank',
    note: 'Backend automation and context engineering tasks.',
    tags: ['Backend automation', 'Context engineering'],
    detail: 'Focused on backend automation workflows and preparing structured context for downstream processing.',
  },
  {
    date: 'Mar 2026–Present',
    kind: 'Co-founder',
    title: 'Co-founder and Frontend Developer',
    place: 'OpenPrep',
    note: 'Free timed practice and question review for Pakistani entry-test students.',
    tags: ['React', 'Tailwind CSS', 'Supabase', 'Vercel'],
    detail: 'Co-founded with Mehdi Ali Qoli to give MDCAT and IBA Karachi students free access to 12,100+ MCQs, timed mock exams, and device-saved session recovery.',
    href: '/projects/openprep',
  },
  {
    date: 'Leadership',
    kind: 'Leadership',
    title: 'Graphics Co-Head',
    place: 'COMSATS Innovation Society',
    note: 'Graphic design for the student society.',
    tags: ['Graphic design', 'Visual hierarchy', 'Typography'],
    detail: 'Leading visual communication and layout design for events and initiatives within the student innovation society.',
  },
  {
    date: 'Undergraduate',
    kind: 'Education',
    title: 'BS Artificial Intelligence',
    place: 'COMSATS University Islamabad',
    note: 'CGPA: 3.60 / 4.00',
    tags: ['Artificial Intelligence', 'OOP', 'Data structures', 'Databases'],
    detail: 'Undergraduate study combining computer science fundamentals, databases, object-oriented programming, machine learning, and applied AI engineering.',
  },
] as const;

export const skills = [
  {
    label: 'Interfaces and delivery',
    text: 'HTML, CSS, JavaScript, TypeScript, React, Vite, Tailwind CSS, YouTube IFrame API, localStorage, Git, GitHub, Vercel, WordPress and WooCommerce.',
  },
  {
    label: 'Data and systems',
    text: 'Supabase Auth, PostgreSQL, SQLite, Node.js, Express, MongoDB, Mongoose, Java, Swing, FastAPI and data structures.',
  },
  {
    label: 'AI and evaluation',
    text: 'Gemini API, structured outputs, prompt restructuring, Python, NumPy, pandas, Matplotlib and scikit-learn.',
  },
] as const;

export interface TechItem {
  name: string;
  projects: { slug: string; title: string }[];
  note: string;
}

export interface TechCategory {
  index: string;
  title: string;
  items: TechItem[];
}

const p = {
  promptdiet: { slug: 'promptdiet', title: 'PromptDiet' },
  openprep: { slug: 'openprep', title: 'OpenPrep' },
  comsats: { slug: 'comsatsprephub', title: 'COMSATSPrepHub' },
  regongches: { slug: 'regongches', title: 'ReGongches' },
  edulearn: { slug: 'edulearn', title: 'EduLearn' },
  hotel: { slug: 'hotel-management-system', title: 'Hotel Management System' },
  vagafund: { slug: 'vagafund', title: 'VAGAFund' },
};

export const techEcosystem: TechCategory[] = [
  {
    index: '01',
    title: 'Frontend Engineering',
    items: [
      { name: 'React', projects: [p.promptdiet, p.openprep, p.comsats, p.vagafund], note: 'Component state, timed quizzes, split editors, and Horquva internship work.' },
      { name: 'JavaScript', projects: [p.openprep, p.comsats, p.regongches, p.edulearn], note: 'Client-side flows, event-driven timers, and local compression fallback.' },
      { name: 'TypeScript', projects: [p.vagafund], note: 'Typed ledger frontend and this Astro portfolio.' },
      { name: 'HTML & CSS', projects: [p.regongches, p.edulearn, p.openprep], note: 'Semantic markup, responsive layouts, custom WordPress themes.' },
      { name: 'Tailwind CSS', projects: [p.openprep, p.comsats], note: 'Responsive student practice interfaces and calculators.' },
      { name: 'Vite', projects: [p.promptdiet], note: 'Fast frontend dev/build tooling for the split editor.' },
    ],
  },
  {
    index: '02',
    title: 'Applied Artificial Intelligence',
    items: [
      { name: 'Python', projects: [p.promptdiet], note: 'Log compression engine, tiktoken counting, and GCI classical ML coursework.' },
      { name: 'Gemini API', projects: [p.comsats, p.promptdiet], note: 'Structured JSON quiz generation and compact prompt rewrites.' },
      { name: 'Prompt Engineering', projects: [p.promptdiet, p.comsats], note: 'KV-cache prefix alignment, token budgeting, and schema-constrained outputs.' },
      { name: 'Machine Learning', projects: [p.promptdiet], note: 'Data preprocessing, validation splits, baselines, and regularization (GCI).' },
      { name: 'Structured Validation', projects: [p.comsats], note: 'Fenced JSON parsing, choice uniqueness checks, and fallback routing.' },
    ],
  },
  {
    index: '03',
    title: 'Backend & Data',
    items: [
      { name: 'FastAPI', projects: [p.promptdiet], note: 'Compression, rewrite, and prefix-audit API endpoints.' },
      { name: 'Supabase / PostgreSQL', projects: [p.openprep, p.comsats, p.vagafund, p.promptdiet], note: 'Question banks, auth verification, quotas, and group ledger records.' },
      { name: 'Node.js & Express', projects: [p.hotel], note: 'REST API for staff auth, bookings, availability, and billing.' },
      { name: 'MongoDB / Mongoose', projects: [p.hotel], note: 'Document schemas seeded with 1,001 synthetic test records.' },
      { name: 'SQL / SQLite', projects: [p.promptdiet, p.openprep], note: 'Local run persistence and filtered relational queries.' },
      { name: 'Java & Swing', projects: [p.hotel], note: 'Object-oriented desktop reservation system (Room, Suite, Invoice).' },
    ],
  },
  {
    index: '04',
    title: 'Design & Tooling',
    items: [
      { name: 'WordPress', projects: [p.regongches], note: 'Custom editorial theme connecting maker stories to regional commerce.' },
      { name: 'WooCommerce', projects: [p.regongches], note: 'Product catalogue, region/material filtering, cart, and checkout flow.' },
      { name: 'Git & Vercel', projects: [p.openprep, p.comsats, p.promptdiet], note: 'Version control, static/web deployment, and clean CI builds.' },
      { name: 'Graphic Design', projects: [p.regongches], note: 'Graphics Co-Head at COMSATS Innovation Society; layout & typography.' },
      { name: 'jsPDF / YouTube API', projects: [p.vagafund, p.edulearn], note: 'Downloadable ledger statements and clock-synced lecture playback.' },
    ],
  },
];
