// ─────────────────────────────────────────────────────────────
// site.config.ts — One file to personalize your entire blog.
// Fill in your details below. Everything else is automatic.
// ─────────────────────────────────────────────────────────────

const siteConfig = {
  // ── Core ──
  name: 'Your Name',                          // Your full name
  siteUrl: 'https://yourdomain.com',          // Your domain (no trailing slash)
  siteName: 'YourSite',                       // Brand name shown in nav and footer
  siteTagline: 'Your tagline here',           // Short tagline for meta titles
  profileImage: '/profile.jpg',               // Place your image in /public/

  // ── Hero Section ──
  hero: {
    badge: 'Writing about what I build. Building what I write about.',
    headline: 'Your Headline ',
    headlineAccent: 'Goes Here.',
    subtext:
      'A short paragraph about yourself and what you write about. Keep it to 2-3 sentences.',
  },

  // ── About Section ──
  about: {
    shortBio:
      'Your role or title — one sentence summary.',
    paragraphs: [
      'First paragraph of your about section. Tell your story.',
      'Second paragraph. What do you do today?',
      'Third paragraph. What is this site about?',
    ],
    focusAreas: [
      'Topic One',
      'Topic Two',
      'Topic Three',
      'Topic Four',
      'Topic Five',
      'Topic Six',
    ],
    principles: [
      { title: 'First Value', description: 'Why it matters.' },
      { title: 'Second Value', description: 'Why it matters.' },
      { title: 'Third Value', description: 'Why it matters.' },
    ],
  },

  // ── SEO & Metadata ──
  seo: {
    description:
      'Your site description for search engines. 150-160 characters recommended.',
    keywords: [
      'keyword-one',
      'keyword-two',
      'keyword-three',
    ],
    insightsDescription:
      'Description for the insights/articles listing page.',
  },

  // ── Social Links ──
  social: {
    linkedin: '',                             // Full LinkedIn URL or empty string
    twitter: '',                              // Twitter/X handle (without @) or empty string
    github: '',                               // GitHub URL or empty string
  },

  // ── Professional Details (used in JSON-LD schema) ──
  jobTitle: 'Your Job Title',
  knowsAbout: [
    'Topic One',
    'Topic Two',
    'Topic Three',
  ],

  // ── Footer ──
  copyrightYear: new Date().getFullYear(),
};

export default siteConfig;
