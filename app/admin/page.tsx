'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface Article {
  id: string;
  slug: string;
  title: string;
  category: string;
  status: 'draft' | 'published';
  date: string | null;
  updated_at: string;
}

export default function AdminDashboard() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const router = useRouter();

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  async function checkAuthAndLoad() {
    const authRes = await fetch('/api/admin/session');
    if (!authRes.ok) {
      router.push('/admin/login');
      return;
    }
    await loadArticles();
  }

  async function loadArticles() {
    setLoading(true);
    const res = await fetch('/api/admin/articles');
    if (res.ok) {
      const data = await res.json();
      setArticles(data);
    }
    setLoading(false);
  }

  async function triggerRevalidation(slug?: string) {
    try {
      await fetch('/api/admin/revalidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slug }),
      });
    } catch {
      // Non-blocking
    }
  }

  async function handleDelete(id: string, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    const article = articles.find((a) => a.id === id);
    const res = await fetch(`/api/admin/articles/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setArticles((prev) => prev.filter((a) => a.id !== id));
      await triggerRevalidation(article?.slug);
    }
    setDeleting(null);
  }

  async function handleToggleStatus(id: string, currentStatus: string) {
    const newStatus = currentStatus === 'published' ? 'draft' : 'published';
    const article = articles.find((a) => a.id === id);
    const res = await fetch(`/api/admin/articles/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      setArticles((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: newStatus } : a))
      );
      await triggerRevalidation(article?.slug);
    }
  }

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  function formatDate(dateStr: string | null) {
    if (!dateStr) return '—';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Header */}
      <nav className="border-b border-[var(--border)] bg-[var(--background)]/70 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-lg font-bold tracking-tight">
              Dashboard
            </span>
            <span className="text-xs font-mono text-[var(--muted)] bg-[var(--surface-2)] px-2 py-0.5 rounded">
              ADMIN
            </span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-sm text-[var(--muted-soft)] hover:text-[var(--foreground)] transition-colors"
            >
              View Site
            </Link>
            <button
              onClick={handleLogout}
              className="text-sm text-[var(--muted-soft)] hover:text-red-500 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Title + New Article */}
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-2xl font-bold">Articles</h1>
          <Link
            href="/admin/articles/new"
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
          >
            + New Article
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-20 text-[var(--muted-soft)]">Loading...</div>
        ) : articles.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-[var(--muted-soft)] mb-4">No articles yet.</p>
            <Link
              href="/admin/articles/new"
              className="text-blue-500 hover:underline text-sm"
            >
              Create your first article
            </Link>
          </div>
        ) : (
          <div className="border border-[var(--border)] rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-[var(--surface-2)] text-left">
                  <th className="px-4 py-3 font-medium text-[var(--muted-soft)]">Title</th>
                  <th className="px-4 py-3 font-medium text-[var(--muted-soft)] hidden md:table-cell">Category</th>
                  <th className="px-4 py-3 font-medium text-[var(--muted-soft)]">Status</th>
                  <th className="px-4 py-3 font-medium text-[var(--muted-soft)] hidden md:table-cell">Updated</th>
                  <th className="px-4 py-3 font-medium text-[var(--muted-soft)] text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {articles.map((article) => (
                  <tr key={article.id} className="border-t border-[var(--border)] hover:bg-[var(--surface-2)]/50 transition-colors">
                    <td className="px-4 py-3">
                      <Link href={`/admin/articles/${article.id}`} className="hover:text-blue-500 transition-colors font-medium">
                        {article.title}
                      </Link>
                      <div className="text-xs text-[var(--muted)] mt-0.5 font-mono">/{article.slug}</div>
                    </td>
                    <td className="px-4 py-3 text-[var(--muted-soft)] hidden md:table-cell">{article.category}</td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggleStatus(article.id, article.status)}
                        className={`px-2.5 py-1 text-xs font-medium rounded-full transition-colors cursor-pointer ${
                          article.status === 'published'
                            ? 'bg-green-500/10 text-green-500 border border-green-500/20 hover:bg-green-500/20'
                            : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 hover:bg-yellow-500/20'
                        }`}
                      >
                        {article.status}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-[var(--muted-soft)] text-xs hidden md:table-cell">
                      {formatDate(article.updated_at)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/articles/${article.id}`}
                          className="text-xs text-blue-500 hover:underline"
                        >
                          Edit
                        </Link>
                        {article.status === 'published' && (
                          <a
                            href={`/insights/${article.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-[var(--muted-soft)] hover:text-[var(--foreground)]"
                          >
                            View
                          </a>
                        )}
                        <button
                          onClick={() => handleDelete(article.id, article.title)}
                          disabled={deleting === article.id}
                          className="text-xs text-red-500/60 hover:text-red-500 transition-colors"
                        >
                          {deleting === article.id ? '...' : 'Delete'}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
