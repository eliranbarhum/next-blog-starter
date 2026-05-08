import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import ReactMarkdown from 'react-markdown';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import config from '@/site.config';

export const metadata: Metadata = {
  title: `Legal Disclaimer — ${config.siteName}`,
  description:
    `Legal disclaimer and terms of use for ${config.siteName}.`,
  alternates: { canonical: '/legal' },
  robots: { index: true, follow: true },
};

export default function LegalPage() {
  try {
    // Reading legal.md directly from the content folder
    const filePath = path.join(process.cwd(), 'content', 'legal.md');

    if (!fs.existsSync(filePath)) {
      return notFound();
    }

    const fileContent = fs.readFileSync(filePath, 'utf8');
    const { data, content } = matter(fileContent);

    return (
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-sans py-20 px-6">
        <article className="max-w-3xl mx-auto">
          <header className="mb-12 border-b border-[var(--border)] pb-8">
            <h1 className="text-4xl font-bold mb-4">{data.title}</h1>
            <p className="text-[var(--muted)] text-sm">Last Updated: {data.date}</p>
          </header>

          <div className="text-[var(--foreground)]/85 leading-relaxed space-y-6">
            <ReactMarkdown
              components={{
                h3: ({...props}) => <h3 className="text-xl font-bold text-[var(--foreground)] mt-8 mb-4" {...props} />,
                p: ({...props}) => <p className="mb-4" {...props} />,
                strong: ({...props}) => <strong className="text-[var(--foreground)] font-semibold" {...props} />,
              }}
            >
              {content}
            </ReactMarkdown>
          </div>

          <div className="mt-12 pt-8 border-t border-[var(--border)]">
            <a href="/" className="text-[var(--muted)] hover:text-[var(--foreground)] text-sm transition-colors">
              ← Back to Home
            </a>
          </div>
        </article>
      </div>
    );
  } catch (e) {
    return notFound();
  }
}
