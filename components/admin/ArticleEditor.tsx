'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface ArticleData {
  id?: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  status: 'draft' | 'published';
  featured_image_url: string;
}

const CATEGORIES = ['Infrastructure', 'AI Strategy', 'Kubernetes', 'Cloud', 'Security', 'Insight'];

export default function ArticleEditor({ articleId }: { articleId?: string }) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const [article, setArticle] = useState<ArticleData>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    category: 'Insight',
    status: 'draft',
    featured_image_url: '',
  });
  const [loading, setLoading] = useState(!!articleId);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [autoSlug, setAutoSlug] = useState(!articleId);

  useEffect(() => {
    checkAuth();
    if (articleId) loadArticle(articleId);
  }, [articleId]);

  async function checkAuth() {
    const res = await fetch('/api/admin/session');
    if (!res.ok) router.push('/admin/login');
  }

  async function loadArticle(id: string) {
    setLoading(true);
    const res = await fetch(`/api/admin/articles/${id}`);
    if (!res.ok) {
      router.push('/admin');
      return;
    }
    const data = await res.json();
    setArticle({
      id: data.id,
      title: data.title || '',
      slug: data.slug || '',
      excerpt: data.excerpt || '',
      content: data.content || '',
      category: data.category || 'Insight',
      status: data.status || 'draft',
      featured_image_url: data.featured_image_url || '',
    });
    setAutoSlug(false);
    setLoading(false);
  }

  function slugify(text: string): string {
    return text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  function handleTitleChange(value: string) {
    setArticle((prev) => ({
      ...prev,
      title: value,
      slug: autoSlug ? slugify(value) : prev.slug,
    }));
  }

  const handleSave = useCallback(async (status?: 'draft' | 'published') => {
    setError('');
    setSaving(true);
    setSaved(false);

    const payload = {
      ...article,
      status: status || article.status,
    };

    try {
      let res: Response;
      if (articleId) {
        res = await fetch(`/api/admin/articles/${articleId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/admin/articles', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Failed to save');
        return;
      }

      const data = await res.json();

      // Trigger revalidation so the live site picks up changes immediately
      try {
        await fetch('/api/admin/revalidate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ slug: article.slug }),
        });
      } catch {
        // Revalidation failure shouldn't block the save
      }

      if (!articleId && data.id) {
        router.push(`/admin/articles/${data.id}`);
      } else {
        setArticle((prev) => ({ ...prev, status: status || prev.status }));
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
      }
    } catch {
      setError('Network error');
    } finally {
      setSaving(false);
    }
  }, [article, articleId, router]);

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Upload failed');
        return;
      }

      const data = await res.json();
      // Insert markdown image at cursor position
      const textarea = textareaRef.current;
      if (textarea) {
        const pos = textarea.selectionStart;
        const before = article.content.slice(0, pos);
        const after = article.content.slice(pos);
        const imageMarkdown = `\n![${file.name}](${data.url})\n`;
        setArticle((prev) => ({ ...prev, content: before + imageMarkdown + after }));
      } else {
        setArticle((prev) => ({
          ...prev,
          content: prev.content + `\n![${file.name}](${data.url})\n`,
        }));
      }
    } catch {
      setError('Upload failed');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  // Keyboard shortcut: Ctrl/Cmd + S to save
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 's') {
        e.preventDefault();
        handleSave();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleSave]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--background)] flex items-center justify-center text-[var(--muted-soft)]">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      {/* Header */}
      <nav className="border-b border-[var(--border)] bg-[var(--background)]/70 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push('/admin')}
              className="text-[var(--muted-soft)] hover:text-[var(--foreground)] text-sm transition-colors"
            >
              &larr; Articles
            </button>
            <span className="text-[var(--border)]">|</span>
            <span className="text-xs font-mono text-[var(--muted)]">
              {articleId ? 'EDIT' : 'NEW'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {saved && (
              <span className="text-green-500 text-xs mr-2">Saved</span>
            )}
            {error && (
              <span className="text-red-500 text-xs mr-2">{error}</span>
            )}

            <button
              onClick={() => setShowPreview(!showPreview)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] text-[var(--muted-soft)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors"
            >
              {showPreview ? 'Editor' : 'Preview'}
            </button>

            <button
              onClick={() => handleSave('draft')}
              disabled={saving}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] text-[var(--muted-soft)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Draft'}
            </button>

            <button
              onClick={() => handleSave('published')}
              disabled={saving}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-50"
            >
              {article.status === 'published' ? 'Update & Publish' : 'Publish'}
            </button>

            {article.status === 'published' && (
              <button
                onClick={() => handleSave('draft')}
                disabled={saving}
                className="px-3 py-1.5 text-xs font-medium rounded-lg bg-yellow-600/20 text-yellow-500 border border-yellow-500/20 hover:bg-yellow-600/30 transition-colors disabled:opacity-50"
              >
                Unpublish
              </button>
            )}
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-6 py-6">
        {showPreview ? (
          /* Preview Mode */
          <div className="max-w-3xl mx-auto">
            <div className="mb-6">
              <span className="px-3 py-1 text-xs font-bold rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
                {article.category}
              </span>
            </div>
            <h1 className="text-4xl font-bold tracking-tight mb-4">{article.title || 'Untitled'}</h1>
            {article.excerpt && (
              <p className="text-xl text-[var(--muted-soft)] leading-relaxed italic border-l-2 border-[var(--border-strong)] pl-6 mb-12">
                {article.excerpt}
              </p>
            )}
            <div className="prose-custom text-lg leading-relaxed text-[var(--foreground)]/85">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
            </div>
          </div>
        ) : (
          /* Editor Mode */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main content area */}
            <div className="lg:col-span-2 space-y-4">
              <div>
                <input
                  type="text"
                  value={article.title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder="Article title..."
                  className="w-full text-2xl font-bold bg-transparent border-none outline-none text-[var(--foreground)] placeholder:text-[var(--muted)]"
                />
              </div>

              <div>
                <textarea
                  ref={textareaRef}
                  value={article.content}
                  onChange={(e) => setArticle((prev) => ({ ...prev, content: e.target.value }))}
                  placeholder="Write your article in markdown..."
                  rows={30}
                  className="w-full bg-[var(--surface-2)] border border-[var(--border)] rounded-xl p-4 text-sm font-mono text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-blue-500/50 resize-y leading-relaxed"
                />
              </div>

              {/* Image upload */}
              <div className="flex items-center gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-[var(--border)] text-[var(--muted-soft)] hover:text-[var(--foreground)] hover:bg-[var(--surface-2)] transition-colors disabled:opacity-50"
                >
                  {uploading ? 'Uploading...' : 'Upload Image'}
                </button>
                <span className="text-xs text-[var(--muted)]">
                  JPEG, PNG, GIF, WebP, SVG — max 5MB
                </span>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-4">
              <div className="border border-[var(--border)] rounded-xl p-4 space-y-4">
                <h3 className="text-sm font-medium text-[var(--muted-soft)]">Article Settings</h3>

                <div>
                  <label className="block text-xs text-[var(--muted)] mb-1">Slug</label>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[var(--muted)]">/insights/</span>
                    <input
                      type="text"
                      value={article.slug}
                      onChange={(e) => {
                        setAutoSlug(false);
                        setArticle((prev) => ({ ...prev, slug: e.target.value }));
                      }}
                      className="flex-1 px-2 py-1.5 text-xs font-mono bg-[var(--surface-2)] border border-[var(--border)] rounded text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[var(--muted)] mb-1">Category</label>
                  <select
                    value={article.category}
                    onChange={(e) => setArticle((prev) => ({ ...prev, category: e.target.value }))}
                    className="w-full px-2 py-1.5 text-sm bg-[var(--surface-2)] border border-[var(--border)] rounded text-[var(--foreground)] focus:outline-none focus:ring-1 focus:ring-blue-500/50"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[var(--muted)] mb-1">Excerpt</label>
                  <textarea
                    value={article.excerpt}
                    onChange={(e) => setArticle((prev) => ({ ...prev, excerpt: e.target.value }))}
                    rows={3}
                    placeholder="Brief summary for previews and SEO..."
                    className="w-full px-2 py-1.5 text-sm bg-[var(--surface-2)] border border-[var(--border)] rounded text-[var(--foreground)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-1 focus:ring-blue-500/50 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[var(--muted)] mb-1">Status</label>
                  <div className={`inline-flex px-2.5 py-1 text-xs font-medium rounded-full ${
                    article.status === 'published'
                      ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                      : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                  }`}>
                    {article.status}
                  </div>
                </div>
              </div>

              {/* Quick tips */}
              <div className="border border-[var(--border)] rounded-xl p-4">
                <h3 className="text-sm font-medium text-[var(--muted-soft)] mb-2">Markdown Tips</h3>
                <div className="text-xs text-[var(--muted)] space-y-1 font-mono">
                  <p>### Heading 3</p>
                  <p>**bold text**</p>
                  <p>*italic text*</p>
                  <p>[link text](url)</p>
                  <p>![alt](image-url)</p>
                  <p>* bullet point</p>
                  <p>&gt; blockquote</p>
                  <p>`inline code`</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
