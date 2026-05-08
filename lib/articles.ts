import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

export interface Article {
  slug: string;
  title: string;
  date: string;
  sortDate: number;
  category: string;
  excerpt: string;
}

const articlesDirectory = path.join(process.cwd(), 'content/articles');

export function getArticles(): Article[] {
  try {
    if (!fs.existsSync(articlesDirectory)) return [];

    const fileNames = fs.readdirSync(articlesDirectory);
    const allArticles = fileNames
      .filter((fileName) => fileName.endsWith('.md'))
      .map((fileName) => {
        const slug = fileName.replace(/\.md$/, '');
        const fullPath = path.join(articlesDirectory, fileName);
        const fileContents = fs.readFileSync(fullPath, 'utf8');
        const { data } = matter(fileContents);

        let sortDate = 0;
        let displayDate = 'May 2026';

        if (data.date) {
          const parts = data.date.split('-');
          if (parts.length === 3) {
            const day = parseInt(parts[0], 10);
            const month = parseInt(parts[1], 10) - 1;
            const year = parseInt(parts[2], 10);
            const dateObj = new Date(year, month, day);
            sortDate = dateObj.getTime();
            displayDate = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
          } else {
            const dateObj = new Date(data.date);
            sortDate = dateObj.getTime();
            displayDate = dateObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
          }
        }

        return {
          slug,
          title: data.title || 'Untitled',
          date: displayDate,
          sortDate,
          category: data.category || 'Insight',
          excerpt: data.excerpt || '',
        };
      });

    return allArticles.sort((a, b) => b.sortDate - a.sortDate);
  } catch {
    return [];
  }
}

export function getArticleSlugs(): string[] {
  if (!fs.existsSync(articlesDirectory)) return [];
  return fs
    .readdirSync(articlesDirectory)
    .filter((f) => f.endsWith('.md'))
    .map((f) => f.replace(/\.md$/, ''));
}

export function getArticleBySlug(slug: string): { data: matter.GrayMatterFile<string>['data']; content: string } | null {
  const filePath = path.join(articlesDirectory, `${slug}.md`);
  if (!fs.existsSync(filePath)) return null;
  const fileContents = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(fileContents);
  return { data, content };
}
