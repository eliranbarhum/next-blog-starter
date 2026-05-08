# Next Blog Starter — Project Context for Claude

## What This Is

A production-ready personal blog built with Next.js 16 (App Router, React 19), Supabase (PostgreSQL), Tailwind CSS 4, and Vercel. It includes a built-in admin dashboard for writing and publishing articles without touching code.

## Architecture

### Public Site
- All pages are **React Server Components** that fetch from Supabase
- Pages use `export const revalidate = 60` as a cache safety net
- Article pages use `generateStaticParams` for build-time pre-rendering
- On-demand revalidation via `/api/admin/revalidate` clears cache instantly after admin edits

### Admin Dashboard (`/admin`)
- Client-side React app behind JWT authentication
- Auth flow: email+password → bcrypt verify → JWT cookie (httpOnly, 30-day expiry)
- Auth library: `jose` for JWT, `bcryptjs` for password verification
- Service role key (server-side only) bypasses RLS for admin operations

### Database (Supabase)
- **articles** table: slug, title, excerpt, content (markdown), category, status (draft/published), date, featured_image_url
- **comments** table: slug (FK to article), user_name, user_email, content
- **admin_users** table: email, password_hash (bcrypt via pgcrypto)
- RLS policies: public can read published articles + read/insert comments. Service role has full access.
- Storage: `article-images` bucket (public) for uploaded images

### Personalization
- **All personal data lives in `site.config.ts`** — name, bio, URLs, SEO, social links, hero text, about section, focus areas, principles
- No personal data should ever be hardcoded in page files
- Profile image goes in `public/` and is referenced in config

## Key Files

| File | Purpose |
|------|---------|
| `site.config.ts` | All site personalization (the only file users customize) |
| `app/page.tsx` | Homepage — hero, latest articles, about section |
| `app/layout.tsx` | Root layout — nav, footer, SEO metadata, JSON-LD schemas |
| `app/globals.css` | Design tokens (colors, shadows), animations, card styles |
| `app/insights/page.tsx` | Article listing with category filtering |
| `app/insights/[slug]/page.tsx` | Individual article page with markdown rendering |
| `app/admin/page.tsx` | Admin dashboard — article list, status toggle, delete |
| `components/admin/ArticleEditor.tsx` | Markdown editor with live preview, image upload, Cmd+S |
| `lib/articles-supabase.ts` | Article fetching (uses anon key, respects RLS) |
| `lib/supabase-admin.ts` | Service role client (bypasses RLS, server-side only) |
| `lib/auth.ts` | JWT session management (createSession, getSession, clearSession) |
| `app/api/admin/revalidate/route.ts` | On-demand cache revalidation endpoint |
| `supabase/setup.sql` | Database setup script (tables, RLS, storage, admin user) |

## Conventions

- **Styling:** Tailwind utility classes + CSS custom properties defined in `globals.css`. Theme tokens: `--accent`, `--background`, `--foreground`, `--surface`, `--border`, etc.
- **Dark mode:** Class-based (`.dark` on `<html>`). Controlled by `ThemeToggle` component, persisted in localStorage.
- **Animations:** CSS keyframes (`fadeUp`, `fadeIn`, `scaleIn`) with stagger delay classes (`.delay-100` through `.delay-600`). Respect `prefers-reduced-motion`.
- **Cards:** Use `.card-elevated` class for hoverable card elements.
- **API routes:** All admin routes check `getSession()` first. Public routes use the anon key Supabase client.
- **Next.js 16:** `params` in page components are Promise-based — must `await params` before use.
- **Markdown:** Articles are stored as raw markdown in Supabase and rendered with `react-markdown` + `remark-gfm`.

## Environment Variables

| Variable | Where Used | Purpose |
|----------|-----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Client + Server | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client + Server | Public API key (respects RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only | Bypasses RLS for admin operations |
| `ADMIN_JWT_SECRET` | Server only | Signs admin session JWTs |

## Common Tasks

### Adding a new page
Create `app/your-page/page.tsx` as a server component. Import `config from '@/site.config'` for any personal data. Add navigation link in `app/page.tsx`.

### Adding a new article category
Edit the `CATEGORIES` array in `components/admin/ArticleEditor.tsx`.

### Changing colors
Edit CSS custom properties in `app/globals.css` — both `:root` (light) and `.dark` blocks.

### Adding a feature to article pages
Edit `app/insights/[slug]/page.tsx`. Use the `article` object which has: slug, title, date, displayDate, lastUpdated, category, excerpt, content.

### Working with the database
Use `getSupabaseAdmin()` from `lib/supabase-admin.ts` for server-side operations that need full access. Use the client from `lib/articles-supabase.ts` for public-facing reads.

## Improving the Site with Claude

Open this project in Claude Code or Cowork mode. Claude will read this file automatically and understand the full architecture. You can ask things like:

- "Add a newsletter signup form to the homepage"
- "Create a /projects page with a grid layout"
- "Add reading time estimation to articles"
- "Change the accent color to green and adjust the dark mode palette"
- "Add an RSS feed at /feed.xml"
- "Add social sharing buttons to article pages"
- "Create a contact form with email notifications"
- "Add article search functionality"
- "Improve mobile navigation with a hamburger menu"
- "Add analytics tracking for article views"

Claude will follow the existing conventions — using `site.config.ts` for personal data, Tailwind for styling, Supabase for data, and the established component patterns.

### Workflow

1. Open the project folder in Claude
2. Describe what you want to add or change
3. Claude makes the code changes
4. Test locally with `npm run dev`
5. Push to GitHub — Vercel deploys automatically

No need to understand the code yourself. Claude handles the implementation; you handle the vision.

## Important Notes

- Never expose `SUPABASE_SERVICE_ROLE_KEY` in client components
- Always use `config` imports instead of hardcoding personal data
- The admin dashboard is at `/admin` — it's excluded from search engines via `robots: noindex`
- Article images upload to the `article-images` Supabase Storage bucket
- Comments use a honeypot field for spam protection — no CAPTCHA needed
