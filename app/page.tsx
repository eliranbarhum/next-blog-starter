import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from "lucide-react";
import ThemeToggle from '@/components/ThemeToggle';
import { getArticles } from '@/lib/articles-supabase';
import config from '@/site.config';

// Revalidate cached pages every 60 seconds as a safety net
export const revalidate = 60;

export default async function HomePage() {
  const allArticles = await getArticles();
  const featuredArticles = allArticles.slice(0, 3);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans">

      {/* ── Navigation ── */}
      <nav className="sticky top-0 w-full z-50 border-b border-[var(--border)] bg-[var(--background)]/80 backdrop-blur-xl">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="text-lg font-bold tracking-tighter">
            {config.siteName}
          </Link>
          <div className="flex items-center gap-6 text-sm font-medium text-[var(--muted-soft)]">
            <Link href="/insights" className="link-underline hover:text-[var(--foreground)] transition-colors">Insights</Link>
            <a href="#about" className="link-underline hover:text-[var(--foreground)] transition-colors">About</a>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* ── Hero Section ── */}
      <section className="hero-gradient">
        <div className="max-w-4xl mx-auto px-6 pt-20 md:pt-32 pb-24 md:pb-36">
          <div className="flex flex-col md:flex-row gap-12 items-start justify-between">

            <div className="space-y-8 flex-1">
              {/* Badge */}
              <div className="animate-fade-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[var(--accent-soft)] border border-[var(--accent)]/20 text-xs font-medium text-[var(--accent)]">
                <span className="flex h-1.5 w-1.5 rounded-full bg-[var(--accent)] pulse-dot"></span>
                {config.hero.badge}
              </div>

              {/* Main heading */}
              <h1 className="animate-fade-up delay-100 text-4xl md:text-6xl font-bold tracking-tight leading-[1.08]">
                {config.hero.headline}
                <br className="hidden md:block" />
                <span className="text-[var(--accent)]">{config.hero.headlineAccent}</span>
              </h1>

              {/* Subtext */}
              <p className="animate-fade-up delay-200 text-lg md:text-xl text-[var(--muted-soft)] max-w-xl leading-relaxed">
                {config.hero.subtext}
              </p>

              {/* CTA */}
              <div className="animate-fade-up delay-300 flex flex-wrap gap-4">
                <Link
                  href="/insights"
                  className="inline-flex items-center gap-2 bg-[var(--foreground)] text-[var(--background)] px-6 py-2.5 rounded-full text-sm font-medium hover:opacity-90 transition-all duration-200 hover:gap-3"
                >
                  Read my insights <ArrowRight size={15} />
                </Link>
                <a
                  href="#about"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium border border-[var(--border-strong)] text-[var(--muted-soft)] hover:text-[var(--foreground)] hover:border-[var(--foreground)]/30 transition-all duration-200"
                >
                  About me
                </a>
              </div>
            </div>

            {/* Profile image */}
            <div className="animate-scale-in delay-300 w-36 h-36 md:w-52 md:h-52 relative shrink-0">
              <div className="absolute -inset-1 rounded-2xl bg-gradient-to-br from-[var(--accent)]/20 to-transparent blur-sm"></div>
              <Image
                src={config.profileImage}
                alt={config.name}
                fill
                sizes="(max-width: 768px) 144px, 208px"
                className="rounded-2xl object-cover border border-[var(--border-strong)] grayscale hover:grayscale-0 transition-all duration-700 relative"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-4xl mx-auto px-6 space-y-32">

        {/* ── Latest Insights ── */}
        <section id="insights" className="scroll-mt-24 pt-20">
          <div className="flex items-center justify-between mb-10">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Latest Insights</h2>
              <p className="text-sm text-[var(--muted-soft)] mt-1">{config.seo.insightsDescription}</p>
            </div>
            {allArticles.length > 3 && (
              <Link href="/insights" className="text-sm text-[var(--accent)] hover:text-[var(--foreground)] transition-colors flex items-center gap-1 shrink-0">
                View all <ArrowRight size={14} />
              </Link>
            )}
          </div>

          <div className="grid gap-4">
            {featuredArticles.length > 0 ? (
              featuredArticles.map((article, i) => (
                <Link
                  key={article.slug}
                  href={`/insights/${article.slug}`}
                  className={`card-elevated group p-6 flex flex-col md:flex-row md:items-center gap-4 md:gap-8 animate-fade-up delay-${(i + 1) * 100}`}
                >
                  <div className="flex items-center gap-4 md:w-44 shrink-0">
                    <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/15 uppercase tracking-wider whitespace-nowrap">
                      {article.category}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-[var(--foreground)]/90 group-hover:text-[var(--foreground)] transition-colors leading-snug">
                      {article.title}
                    </h3>
                    <p className="text-[var(--muted-soft)] text-sm mt-1.5 leading-relaxed line-clamp-2">
                      {article.excerpt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-[var(--muted)] group-hover:text-[var(--accent)] transition-colors">
                    <time className="text-xs tabular-nums">{article.date}</time>
                    <ArrowRight size={14} className="opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-200" />
                  </div>
                </Link>
              ))
            ) : (
              <p className="text-[var(--muted)]">No articles published yet.</p>
            )}
          </div>
        </section>

        {/* ── About Section ── */}
        <section id="about" className="scroll-mt-24 pb-24">
          <div className="animate-fade-up card-elevated p-8 md:p-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">

              {/* Left column */}
              <div className="md:col-span-1 space-y-4">
                <h2 className="text-2xl font-bold tracking-tight">About</h2>
                <p className="text-sm text-[var(--muted-soft)] leading-relaxed">
                  {config.about.shortBio}
                </p>
                {config.social.linkedin && (
                  <a
                    href={config.social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[var(--foreground)] text-[var(--background)] px-5 py-2 rounded-full text-xs font-medium hover:opacity-90 transition-opacity"
                  >
                    LinkedIn Profile <ArrowRight size={13} />
                  </a>
                )}
              </div>

              {/* Right column */}
              <div className="md:col-span-2 space-y-8">
                <div className="space-y-4 text-[var(--muted-soft)] leading-relaxed">
                  {config.about.paragraphs.map((text, i) => (
                    <p key={i} className="text-base">{text}</p>
                  ))}
                </div>

                {/* Focus areas */}
                <div>
                  <h3 className="text-sm font-semibold text-[var(--foreground)] uppercase tracking-wider mb-4">Focus Areas</h3>
                  <div className="flex flex-wrap gap-2">
                    {config.about.focusAreas.map((tag) => (
                      <span
                        key={tag}
                        className="px-3 py-1.5 text-xs font-medium rounded-full bg-[var(--surface-2)] border border-[var(--border)] text-[var(--muted-soft)] hover:text-[var(--foreground)] hover:border-[var(--border-strong)] transition-all duration-200 cursor-default"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Principles */}
                <div className="border-t border-[var(--border)] pt-6">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    {config.about.principles.map((p) => (
                      <div key={p.title}>
                        <div className="text-sm font-semibold text-[var(--foreground)] mb-1">{p.title}</div>
                        <p className="text-xs text-[var(--muted-soft)] leading-relaxed">{p.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

      </main>
    </div>
  );
}
