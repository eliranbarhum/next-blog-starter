'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';

export interface InsightsListArticle {
  slug: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
}

interface Props {
  articles: InsightsListArticle[];
}

export default function InsightsList({ articles }: Props) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredArticles = articles.filter((article) => {
    const q = searchQuery.toLowerCase();
    return (
      article.title.toLowerCase().includes(q) ||
      article.category.toLowerCase().includes(q) ||
      article.excerpt.toLowerCase().includes(q)
    );
  });

  return (
    <>
      <div className="relative mb-12">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          size={18}
        />
        <input
          type="text"
          placeholder="Search by title, category or topic..."
          className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-xl py-3 pl-10 pr-4 text-sm text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:border-blue-500/50 transition-colors"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          aria-label="Search insights"
        />
      </div>

      <div className="space-y-12">
        {filteredArticles.length > 0 ? (
          filteredArticles.map((article) => (
            <article
              key={article.slug}
              className="group relative border-b border-[var(--border)] pb-12 last:border-0"
            >
              <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center">
                  <time className="text-xs font-mono text-[var(--muted)] tabular-nums">
                    {article.date}
                  </time>
                  <span className="text-[10px] font-mono text-[var(--muted)] uppercase tracking-widest bg-[var(--surface-2)] px-2 py-1 rounded">
                    {article.category}
                  </span>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-medium text-[var(--foreground)]/85 group-hover:text-[var(--foreground)] transition-colors">
                    <Link href={`/insights/${article.slug}`}>{article.title}</Link>
                  </h3>
                  <p className="text-[var(--muted-soft)] text-sm leading-relaxed max-w-2xl">
                    {article.excerpt}
                  </p>
                </div>
              </div>
            </article>
          ))
        ) : (
          <div className="py-20 text-center space-y-2">
            <p className="text-[var(--muted-soft)]">
              No insights found matching &quot;{searchQuery}&quot;
            </p>
            <button
              onClick={() => setSearchQuery('')}
              className="text-blue-500 text-sm hover:underline"
            >
              Clear search
            </button>
          </div>
        )}
      </div>
    </>
  );
}
