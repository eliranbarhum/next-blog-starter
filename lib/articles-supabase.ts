import { createClient } from '@supabase/supabase-js';

// Public Supabase client — uses publishable key, respects RLS.
// Only returns published articles (via the RLS policy we set).
function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Supabase env vars not configured');
  return createClient(url, key);
}

export interface Article {
  slug: string;
  title: string;
  date: string;       // display format: "May 2026"
  sortDate: number;
  category: string;
  excerpt: string;
}

export interface ArticleDetail {
  slug: string;
  title: string;
  date: string;        // ISO string for SEO
  displayDate: string;  // "May 2026" for UI
  lastUpdated: string | null;
  category: string;
  excerpt: string;
  content: string;
}

// Fetch all published articles, sorted by date descending.
export async function getArticles(): Promise<Article[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('articles')
    .select('slug, title, date, category, excerpt')
    .eq('status', 'published')
    .order('date', { ascending: false });

  if (error || !data) return [];

  return data.map((row) => {
    const d = new Date(row.date);
    return {
      slug: row.slug,
      title: row.title,
      date: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      sortDate: d.getTime(),
      category: row.category || 'Insight',
      excerpt: row.excerpt || '',
    };
  });
}

// Fetch all published article slugs (for generateStaticParams).
export async function getArticleSlugs(): Promise<string[]> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('articles')
    .select('slug')
    .eq('status', 'published');

  if (error || !data) return [];
  return data.map((row) => row.slug);
}

// Fetch a single published article by slug.
export async function getArticleBySlug(slug: string): Promise<ArticleDetail | null> {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('articles')
    .select('slug, title, date, last_updated, category, excerpt, content')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if (error || !data) return null;

  const d = new Date(data.date);

  return {
    slug: data.slug,
    title: data.title,
    date: d.toISOString(),
    displayDate: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
    lastUpdated: data.last_updated ? new Date(data.last_updated).toISOString() : null,
    category: data.category || 'Insight',
    excerpt: data.excerpt || '',
    content: data.content || '',
  };
}
