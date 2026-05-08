import { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';
import config from '@/site.config';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = config.siteUrl;

  let articleEntries: MetadataRoute.Sitemap = [];

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (url && key) {
      const supabase = createClient(url, key);
      const { data } = await supabase
        .from('articles')
        .select('slug, date, last_updated')
        .eq('status', 'published');

      if (data) {
        articleEntries = data.map((row) => {
          const lastModified = row.last_updated || row.date || new Date().toISOString();
          return {
            url: `${baseUrl}/insights/${row.slug}`,
            lastModified: new Date(lastModified).toISOString(),
            changeFrequency: 'monthly' as const,
            priority: 0.7,
          };
        });
      }
    }
  } catch {
    // If Supabase is unreachable, return static entries only
  }

  return [
    {
      url: baseUrl,
      lastModified: new Date().toISOString(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/insights`,
      lastModified: new Date().toISOString(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    ...articleEntries,
  ];
}
