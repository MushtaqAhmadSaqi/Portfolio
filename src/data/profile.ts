import { existsSync } from 'node:fs';

const resume = existsSync('public/resume.pdf')
  ? { href: '/resume.pdf', label: 'Résumé PDF' }
  : { href: '/resume.webp', label: 'Résumé image' };

export const profile = {
  name: 'Mushtaq Ahmad',
  fullName: 'Mushtaq Ahmad Saqi',
  role: 'Frontend Engineer and Applied AI Developer',
  description: 'I study AI at COMSATS University Islamabad, build tools for developers and co-founded OpenPrep for students preparing for entrance exams.',
  email: 'mushtaqahmedsaqi1234@gmail.com',
  location: 'Islamabad, Pakistan',
  timezone: 'PKT / UTC+5',
  availability: 'Open to internships',
  github: 'https://github.com/MushtaqAhmadSaqi',
  linkedin: 'https://www.linkedin.com/in/mushtaqahmad12/',
  resume,
  school: 'COMSATS University Islamabad',
} as const;

export const approach = [
  {
    title: 'Design for interruption.',
    text: 'I store OpenPrep quiz progress on the device so a student can recover a timed session after a network drop.',
    project: '/projects/openprep#key-decisions',
    link: 'OpenPrep session design',
  },
  {
    title: 'Check the model’s work.',
    text: 'I validate Gemini’s output before the quiz renders. I added quotas and a retry path for malformed responses.',
    project: '/projects/comsatsprephub#key-decisions',
    link: 'COMSATSPrepHub validation',
  },
  {
    title: 'Keep context close.',
    text: 'I tied EduLearn notes to the playback clock so a student can return directly to the explanation they saved.',
    project: '/projects/edulearn#key-decisions',
    link: 'EduLearn note design',
  },
];

export const lab = [
  {
    date: 'Oct 2026', topic: 'Classical ML', title: 'What survives the validation split?',
    hypothesis: 'A strong training score should hold up on unseen rows.',
    result: 'My validation score lagged. I traced feature leakage and studied how regularization affected the baseline.',
  },
  {
    date: 'Jun–Jul 2026', topic: 'Applied AI', title: 'Can a model reply drive a quiz?',
    hypothesis: 'A schema could give the quiz UI predictable data.',
    result: 'I shipped a parser and a retry path for responses with missing fields or markdown fences.',
    href: '/projects/comsatsprephub#approach',
  },
  {
    date: 'Jan–Feb 2026', topic: 'Systems', title: 'The same booking domain, twice.',
    hypothesis: 'A Swing app and an API would expose different modeling problems.',
    result: 'I built both versions and seeded 1,001 records to exercise availability, pagination and aggregation.',
    href: '/projects/hotel-management-system',
  },
  {
    date: 'Autumn 2025', topic: 'Coursework', title: 'Learning OOP through Swing.',
    hypothesis: 'A booking GUI would put class design and event handling to work.',
    result: 'I modeled rooms, suites and invoices and wired the booking flows by hand.',
    href: '/projects/hotel-management-system#approach',
  },
];

export const timeline = [
  { date: 'Oct 2026', title: 'GCI World AI Course', place: 'University of Tokyo · Matsuo & Iwasawa Lab', note: 'Python, data preprocessing and classical ML baselines.' },
  { date: 'Aug–Sep 2026', title: 'Frontend Engineering Intern', place: 'Horquva LLC', note: 'Built reusable React components and client-side data flows during an eight-week remote internship.' },
  { date: 'Aug–Sep 2026', title: 'Backend Internship Track', place: 'FlyRank', note: 'Worked on backend automation and context engineering tasks.' },
  { date: 'Mar 2026–present', title: 'Co-founder and Frontend Developer', place: 'OpenPrep', note: 'Co-built free timed practice and question review for Pakistani entry-test students.' },
  { date: 'Leadership', title: 'Graphics Co-Head', place: 'COMSATS Innovation Society', note: 'Graphic design for the student society.' },
  { date: 'Undergraduate', title: 'BS Artificial Intelligence', place: 'COMSATS University Islamabad', note: 'CGPA 3.60 / 4.00.' },
];

export const skills = [
  {
    label: 'Interfaces and delivery',
    text: 'HTML, CSS, JavaScript, React, Vite, Tailwind CSS, YouTube IFrame API, localStorage, Git, GitHub, Vercel, Netlify and GitHub Pages.',
  },
  {
    label: 'Data and systems',
    text: 'Supabase Auth, PostgreSQL, row-level security, Node.js, Express, MongoDB, Mongoose, Java, Swing, C++ and data structures.',
  },
  {
    label: 'AI and evaluation',
    text: 'Gemini API, structured outputs, Python, NumPy, pandas, Matplotlib and scikit-learn.',
  },
];
