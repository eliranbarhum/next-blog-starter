import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import Link from 'next/link';
import config from '@/site.config';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(config.siteUrl),
  title: {
    default: `${config.siteName} | ${config.siteTagline}`,
    template: '%s',
  },
  description: config.seo.description,
  applicationName: config.siteName,
  authors: [{ name: config.name, url: config.siteUrl }],
  creator: config.name,
  publisher: config.siteName,
  keywords: config.seo.keywords,
  alternates: { canonical: '/' },
  robots: { index: true, follow: true },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: config.siteUrl,
    siteName: config.siteName,
    title: `${config.siteName} | ${config.siteTagline}`,
    description: config.seo.description,
    images: [{ url: config.profileImage, width: 1200, height: 630, alt: config.siteName }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${config.siteName} | ${config.siteTagline}`,
    description: config.seo.description,
    images: [config.profileImage],
  },
};

// Build social links array for JSON-LD sameAs
const sameAs = [
  config.social.linkedin,
  config.social.twitter ? `https://twitter.com/${config.social.twitter}` : '',
  config.social.github,
].filter(Boolean);

const siteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Person',
      '@id': `${config.siteUrl}/#person`,
      name: config.name,
      url: config.siteUrl,
      image: `${config.siteUrl}${config.profileImage}`,
      jobTitle: config.jobTitle,
      ...(sameAs.length > 0 && { sameAs }),
      knowsAbout: config.knowsAbout,
    },
    {
      '@type': 'WebSite',
      '@id': `${config.siteUrl}/#website`,
      url: config.siteUrl,
      name: config.siteName,
      description: config.seo.description,
      publisher: { '@id': `${config.siteUrl}/#person` },
      inLanguage: 'en',
    },
  ],
};

const themeInitScript = `
  (function() {
    try {
      var stored = localStorage.getItem('theme');
      var theme = stored === 'light' || stored === 'dark'
        ? stored
        : 'dark';
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      document.documentElement.classList.add('dark');
    }
  })();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--background)] text-[var(--foreground)]">
        <main className="flex-grow">
          {children}
        </main>

        <Analytics />

        <footer className="border-t border-[var(--border)] bg-[var(--background)] py-12">
          <div className="max-w-3xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="text-[var(--muted)] text-xs font-mono">
              &copy; {config.copyrightYear} {config.siteName.toUpperCase()}. ALL RIGHTS RESERVED.
            </div>
            <div className="flex gap-6">
              <Link
                href="/legal"
                className="text-[var(--muted)] hover:text-[var(--foreground)] text-xs transition-colors duration-200"
              >
                Legal Disclaimer
              </Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
