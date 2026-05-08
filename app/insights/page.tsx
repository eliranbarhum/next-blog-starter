import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';
import InsightsList from '@/components/InsightsList';
import { getArticles } from '@/lib/articles-supabase';
import config from '@/site.config';

// Revalidate cached pages every 60 seconds as a safety net
export const revalidate = 60;

export const metadata: Metadata = {
  title: `All Insights — ${config.siteName}`,
  description: config.seo.insightsDescription,
  alternates: { canonical: '/insights' },
  openGraph: {
    title: `All Insights — ${config.siteName}`,
    description: config.seo.insightsDescription,
    url: `${config.siteUrl}/insights`,
    siteName: config.siteName,
    type: 'website',
    images: [{ url: config.profileImage, width: 1200, height: 630, alt: config.siteName }],
  },
  twitter: {
    card: 'summary_large_image',
    title: `All Insights — ${config.siteName}`,
    description: config.seo.insightsDescription,
    images: [config.profileImage],
  },
};

export default async function InsightsArchive() {
  const articles = await getArticles();

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans">
      <nav className="border-b border-[var(--border)] bg-[var(--background)]/70 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link
            href="/"
            className="text-[var(--muted-soft)] hover:text-[var(--foreground)] flex items-center gap-2 text-sm transition-colors"
          >
            <ArrowLeft size={16} /> Back to Home
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm font-mono text-[var(--muted)]">ARCHIVE</span>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <main className="max-w-3xl mx-auto px-6 py-20">
        <header className="mb-12 space-y-6">
          <h1 className="text-4xl font-bold tracking-tight">All Insights</h1>
          <p className="text-[var(--muted-soft)] leading-relaxed max-w-2xl">
            {config.seo.insightsDescription}
          </p>
        </header>

        <InsightsList articles={articles} />
      </main>
    </div>
  );
}
