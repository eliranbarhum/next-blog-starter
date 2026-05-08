import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Comments from '@/components/Comments';
import ThemeToggle from '@/components/ThemeToggle';
import { getArticleSlugs, getArticleBySlug } from '@/lib/articles-supabase';
import config from '@/site.config';

// Revalidate cached pages every 60 seconds as a safety net
export const revalidate = 60;

interface Props {
  params: Promise<{ slug: string }>;
}

// Pre-build every article page at build time. Faster pages, better SEO.
export async function generateStaticParams() {
  const slugs = await getArticleSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) {
    return { title: `Not Found — ${config.siteName}` };
  }

  const title = `${article.title} — ${config.siteName}`;
  const description =
    article.excerpt || config.seo.description;
  const url = `${config.siteUrl}/insights/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: `/insights/${slug}` },
    openGraph: {
      title,
      description,
      url,
      siteName: config.siteName,
      type: 'article',
      publishedTime: article.date,
      modifiedTime: article.lastUpdated || article.date,
      authors: [config.name],
      tags: article.category ? [article.category] : undefined,
      images: [
        { url: config.profileImage, width: 1200, height: 630, alt: article.title },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [config.profileImage],
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);

  if (!article) {
    return notFound();
  }

  const url = `${config.siteUrl}/insights/${slug}`;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: article.title,
    description: article.excerpt,
    datePublished: article.date,
    dateModified: article.lastUpdated || article.date,
    articleSection: article.category,
    image: `${config.siteUrl}${config.profileImage}`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    author: {
      '@type': 'Person',
      name: config.name,
      url: config.siteUrl,
      ...(config.social.linkedin && {
        sameAs: [config.social.linkedin],
      }),
    },
    publisher: {
      '@type': 'Organization',
      name: config.siteName,
      url: config.siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${config.siteUrl}${config.profileImage}`,
      },
    },
  };

  const lastUpdatedDisplay = article.lastUpdated
    ? new Date(article.lastUpdated).toLocaleDateString('en-US', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : null;

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans">
      <script
        type="application/ld+json"
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="border-b border-[var(--border)] bg-[var(--background)]/70 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-3xl mx-auto px-6 py-4 flex justify-between items-center">
          <a
            href="/"
            className="text-xl font-bold tracking-tighter hover:text-[var(--muted-soft)] transition-colors"
          >
            {config.siteName}
          </a>
          <div className="flex items-center gap-4">
            <a
              href="/#insights"
              className="text-sm text-[var(--muted-soft)] hover:text-[var(--foreground)] transition-colors"
            >
              Back to Insights
            </a>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      <article className="max-w-3xl mx-auto pt-20 pb-40 px-6">
        <header className="mb-12">
          <div className="flex flex-wrap gap-4 items-center mb-6">
            <span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
              {article.category}
            </span>
            <span className="text-[var(--muted)] text-sm">{article.displayDate}</span>

            {lastUpdatedDisplay && (
              <span className="text-[var(--muted)] text-xs italic">
                Updated: {lastUpdatedDisplay}
              </span>
            )}
          </div>

          <h1 className="text-5xl font-bold tracking-tight mb-8 leading-tight">
            {article.title}
          </h1>
          <p className="text-xl text-[var(--muted-soft)] leading-relaxed italic border-l-2 border-[var(--border-strong)] pl-6">
            {article.excerpt}
          </p>
        </header>

        <div className="text-lg leading-relaxed text-[var(--foreground)]/85 border-b border-[var(--border)] pb-20">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h3: ({ ...props }) => (
                <h3 className="text-2xl font-bold text-[var(--foreground)] mt-12 mb-6" {...props} />
              ),
              h2: ({ ...props }) => (
                <h2 className="text-3xl font-bold text-[var(--foreground)] mt-14 mb-6" {...props} />
              ),
              p: ({ ...props }) => <p className="mb-6" {...props} />,
              ul: ({ ...props }) => (
                <ul className="list-disc pl-6 mb-6 space-y-4" {...props} />
              ),
              ol: ({ ...props }) => (
                <ol className="list-decimal pl-6 mb-6 space-y-4" {...props} />
              ),
              li: ({ ...props }) => (
                <li className="text-[var(--foreground)]/85" {...props} />
              ),
              strong: ({ ...props }) => (
                <strong className="font-bold text-[var(--foreground)]" {...props} />
              ),
              blockquote: ({ ...props }) => (
                <blockquote
                  className="border-l-2 border-blue-500/50 pl-6 italic text-[var(--muted-soft)] my-6"
                  {...props}
                />
              ),
              code: ({ ...props }) => (
                <code
                  className="bg-[var(--surface-2)] text-[var(--foreground)] px-1.5 py-0.5 rounded text-[0.9em] font-mono"
                  {...props}
                />
              ),
              hr: () => (
                <hr className="my-10 border-[var(--border)]" />
              ),
              table: ({ ...props }) => (
                <div className="my-8 overflow-x-auto">
                  <table className="w-full text-sm border border-[var(--border)] rounded-lg" {...props} />
                </div>
              ),
              th: ({ ...props }) => (
                <th
                  className="text-left p-3 bg-[var(--surface-2)] border-b border-[var(--border)] font-semibold"
                  {...props}
                />
              ),
              td: ({ ...props }) => (
                <td className="p-3 border-b border-[var(--border)]" {...props} />
              ),
              img: ({ ...props }) => (
                <img
                  {...props}
                  className="w-full rounded-3xl border border-[var(--border)] my-10 shadow-2xl"
                  loading="lazy"
                  alt={props.alt || ''}
                />
              ),
              a: ({ node, ...props }) => {
                const isInternal = props.href?.startsWith('/') || props.href?.startsWith('#');
                return (
                  <a
                    {...props}
                    target={isInternal ? undefined : '_blank'}
                    rel={isInternal ? undefined : 'noopener noreferrer'}
                    className="text-blue-500 hover:underline inline-flex items-center gap-1"
                  >
                    {props.children}
                    {!isInternal && <span className="text-[10px]">↗</span>}
                  </a>
                );
              },
            }}
          >
            {article.content}
          </ReactMarkdown>
        </div>

        <Comments slug={slug} />
      </article>
    </div>
  );
}
