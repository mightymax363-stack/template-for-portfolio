export interface StatItem {
  value: number;
  suffix: string;
  label: string;
}

export type ProjectVisualType =
  | 'image'
  | 'benchmark'
  | 'agency'
  | 'cyber'
  | 'learning'
  | 'events'
  | 'booking'
  | 'spider';

export interface ProjectItem {
  id: string;
  index: string;
  category: string;
  title: string;
  subtitle?: string;
  description: string;
  tags: string[];
  visualType: ProjectVisualType;
  image?: string;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  badge?: string;
  priceLabel: string;
  price: string;
}

export interface SkillItem {
  name: string;
  subtitle: string;
  level: 'Advanced' | 'Proficient';
}

export interface TechStackItem {
  id: string;
  name: string;
  color: string;
}

export const BRAND = {
  firstLetter: 'A',
  restName: 'SWIN.',
  fullName: 'ASWIN',
  roleLine: 'Full-Stack & AI Developer',
  eyebrow: 'CS ENGINEER • INDEPENDENT DEVELOPER',
  roles: ['FULL-STACK DEVELOPER', 'AI BUILDER'],
  tagline: 'Building intelligent software that solves real problems.',
  heroPortrait: '/images/hero-portrait.png',
  preloaderWords: [
    { text: 'THE', red: false },
    { text: 'DEVELOPER', red: true },
    { text: 'WHO', red: false },
    { text: 'TURNS', red: false },
    { text: 'IDEAS', red: true },
    { text: 'INTO', red: false },
    { text: 'SOFTWARE', red: true },
  ],
  preloaderCollapseWords: ['Architecting', 'Software', 'With', 'Intelligent', 'Nuance'],
  navLinks: [
    { label: 'Projects', href: '#projects' },
    { label: 'About', href: '#about' },
    { label: 'Services', href: '#services' },
    { label: 'Skills', href: '#skills' },
    { label: 'Contact', href: '#contact' },
  ],
  footerNavLinks: [
    { label: 'About', href: '#about' },
    { label: 'Skills', href: '#skills' },
    { label: 'Projects', href: '#projects' },
    { label: 'Services', href: '#services' },
    { label: 'Contact', href: '#contact' },
  ],
};

export const STATS: StatItem[] = [
  { value: 25, suffix: '+', label: 'Software Projects Built' },
  { value: 10, suffix: '+', label: 'Technologies Used' },
  { value: 15, suffix: '+', label: 'Services Offered' },
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'sensor-trust-lab',
    index: '01',
    category: 'AI & IoT',
    title: 'Sensor Trust Lab',
    subtitle: 'Home Mind AI',
    description:
      'Smart-home sensor verification system using trust scores, cross-sensor validation, quarantine and alerts.',
    tags: ['AI', 'IoT', 'Python', 'Intelligent Systems'],
    visualType: 'image',
    image: '/images/project-01.png',
  },
  {
    id: 'system-performance-benchmarking',
    index: '02',
    category: 'Full-Stack',
    title: 'System Performance Benchmarking',
    description:
      'Compare Bubble Sort and Insertion Sort using mean, median, mode, variance, standard deviation and execution time.',
    tags: ['React', 'FastAPI', 'SQLite', 'Recharts'],
    visualType: 'benchmark',
  },
  {
    id: 'elless-international',
    index: '03',
    category: 'Creative Development',
    title: 'Elless International Website',
    description:
      'Multi-page textile website concept featuring interactive fabric storytelling, animated visuals, brand information and product experiences.',
    tags: ['React', 'Three.js', 'GSAP', 'Creative Development'],
    visualType: 'image',
    image: '/images/project-03.png',
  },
  {
    id: 'anubhav-solutions',
    index: '04',
    category: 'Web Development',
    title: 'Anubhav Solutions Website',
    description:
      'Digital agency website concept featuring services, interactive 3D elements, animations and conversion-focused design.',
    tags: ['React', 'Vite', 'Three.js', 'GSAP'],
    visualType: 'agency',
  },
  {
    id: 'edge-iiotset-ml',
    index: '05',
    category: 'Machine Learning',
    title: 'Edge-IIoTset Cybersecurity ML Project',
    description:
      'Cybersecurity classification on the 1.6 GB Edge-IIoTset dataset, trained in Colab with LightGBM and XGBoost, category_encoders, imbalanced-learn and Optuna tuning to maximize classification accuracy, with Supabase/Postgres integration.',
    tags: ['Colab', 'LightGBM', 'XGBoost', 'Optuna', 'Supabase'],
    visualType: 'cyber',
  },
  {
    id: 'unigram-learning',
    index: '06',
    category: 'AI Platform',
    title: 'Unigram Learning Platform',
    description:
      'Student and mentor learning platform with AI-assisted learning, built on Supabase, Edge Functions and Hugging Face inference.',
    tags: ['Supabase', 'Edge Functions', 'Hugging Face', 'AI-Assisted Learning'],
    visualType: 'learning',
  },
  {
    id: 'elevaite',
    index: '07',
    category: 'AI Platform',
    title: 'ElevAIte',
    subtitle: 'AI Event Platform',
    description:
      'Event-management concept with AI-related features, built with React 19 and Supabase.',
    tags: ['React 19', 'Supabase', 'NODE_EVENT', 'AI Features'],
    visualType: 'events',
  },
  {
    id: 'turf-booking',
    index: '08',
    category: 'Web App',
    title: 'Turf Booking Application',
    description:
      'Turf booking application with a booking system, Gmail login and a Stripe demo payment flow.',
    tags: ['Booking System', 'Gmail Login', 'Stripe Demo'],
    visualType: 'booking',
  },
  {
    id: 'spider-portfolio',
    index: '09',
    category: 'Creative Development',
    title: 'Interactive Spider-Themed Portfolio',
    description:
      'Red-and-black interactive web concept featuring spider imagery, hover-based transformations, visual transitions and animated sections.',
    tags: ['React', 'Interactive UI', 'Animation', 'Creative Development'],
    visualType: 'spider',
  },
];

export const ABOUT = {
  eyebrow: 'Engineer · Developer · Builder',
  heading: 'ABOUT ME.',
  paragraphs: [
    "I'm a Computer Science Engineering student and independent developer who builds full-stack and AI-powered software.",
    'I turn ideas into working products, from clean backends and databases to interactive front ends.',
  ],
  technologies: ['React', 'Python', 'FastAPI', 'PostgreSQL', 'Supabase', 'Three.js'],
  focusAreas: ['Full-Stack Development', 'Backend Engineering', 'AI-Powered Apps'],
  portrait: '/images/card-portrait.png',
  name: 'ASWIN',
  role: 'INDEPENDENT DEVELOPER',
};

export const SERVICES: ServiceItem[] = [
  {
    id: 'fullstack',
    index: '01',
    title: 'Full-Stack Web Applications',
    badge: 'Specialty',
    priceLabel: 'Starts from',
    price: '₹15,000',
  },
  {
    id: 'ai-automation',
    index: '02',
    title: 'AI-Powered Apps & Automation',
    priceLabel: 'Starts from',
    price: '₹10,000',
  },
  {
    id: 'backend-apis',
    index: '03',
    title: 'Backend APIs & Databases',
    priceLabel: 'From – to',
    price: '₹6,000 – ₹15,000',
  },
  {
    id: 'business-websites',
    index: '04',
    title: 'Business Websites & Landing Pages',
    priceLabel: 'From – to',
    price: '₹4,000 – ₹12,000',
  },
  {
    id: 'interactive-3d',
    index: '05',
    title: 'Interactive 3D Web Experiences',
    priceLabel: 'From – to',
    price: '₹8,000 – ₹20,000',
  },
];

export const SERVICES_DISCLAIMER =
  '*Final pricing depends on features, complexity, timeline and project scope.';

export const SKILLS: SkillItem[] = [
  { name: 'Full-Stack Development', subtitle: 'React · JavaScript', level: 'Advanced' },
  { name: 'Backend APIs', subtitle: 'Python · FastAPI', level: 'Advanced' },
  { name: 'Databases', subtitle: 'PostgreSQL · Supabase · SQLite', level: 'Proficient' },
  { name: 'AI-Powered Applications', subtitle: 'AI Integration', level: 'Proficient' },
  { name: 'Interactive 3D Web', subtitle: 'Three.js · GSAP', level: 'Proficient' },
  { name: 'Software Engineering', subtitle: 'Algorithms · Benchmarking', level: 'Proficient' },
];

export const TECH_STACK: TechStackItem[] = [
  { id: 'react', name: 'React', color: '#61dafb' },
  { id: 'javascript', name: 'JavaScript', color: '#f7df1e' },
  { id: 'python', name: 'Python', color: '#4b8bbe' },
  { id: 'fastapi', name: 'FastAPI', color: '#05a38f' },
  { id: 'postgresql', name: 'PostgreSQL', color: '#6a93e8' },
  { id: 'supabase', name: 'Supabase', color: '#3fcf8e' },
  { id: 'sqlite', name: 'SQLite', color: '#2c9bdb' },
  { id: 'threejs', name: 'Three.js', color: '#ffffff' },
  { id: 'gsap', name: 'GSAP', color: '#88ce02' },
];

export const CONTACT = {
  eyebrow: 'Get In Touch',
  heading: 'CONTACT.',
  whatsapp: {
    label: 'WhatsApp',
    value: '73395639994',
    href: 'https://wa.me/73395639994?text=Hi%20Aswin%2C%20I%20visited%20your%20portfolio%20and%20would%20like%20to%20discuss%20a%20project.',
  },
  phone: {
    label: 'Call',
    value: '73395639994',
    href: 'tel:+73395639994',
  },
  email: {
    label: 'Direct Inquiries',
    value: 'aswin.swag19@gmail.com',
    href: 'mailto:aswin.swag19@gmail.com',
    status: 'Open To New Projects',
  },
  socials: [
    { label: 'GitHub', href: 'https://github.com' },
    { label: 'LinkedIn', href: 'https://linkedin.com' },
  ],
};
