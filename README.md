# Next Blog Starter

A production-ready personal blog with a built-in admin dashboard. Built with Next.js 16, Supabase, and Vercel.

**Live demo:** [barhum.ai](https://barhum.ai)

## What You Get

- **Admin dashboard** at `/admin` — write, edit, publish articles with a markdown editor
- **Dark/light mode** with smooth transitions and no flash on load
- **SEO optimized** — JSON-LD schemas, Open Graph, Twitter cards, sitemap, robots.txt
- **Comments system** — visitors can leave comments on articles (with honeypot spam protection)
- **Image uploads** — drag images into articles, stored in Supabase Storage
- **On-demand revalidation** — edits in the admin dashboard go live instantly
- **Responsive design** — looks great on desktop, tablet, and mobile
- **Animations** — scroll-triggered fade-ups, hover effects, reduced-motion support

## Tech Stack

| Layer | Tool |
|-------|------|
| Framework | Next.js 16 (App Router, React 19) |
| Styling | Tailwind CSS 4 + CSS custom properties |
| Database | Supabase (PostgreSQL + Row Level Security) |
| Auth | JWT sessions with `jose` + `bcryptjs` |
| Storage | Supabase Storage (article images) |
| Hosting | Vercel (auto-deploy from GitHub) |
| Analytics | Vercel Analytics |

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/eliranbarhum/next-blog-starter.git
cd next-blog-starter
npm install
```

### 2. Set up Supabase

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and paste the contents of `supabase/setup.sql`
3. **Before running:** change the admin email and password at the bottom of the script
4. Run the script

### 3. Configure environment variables

Copy `.env.example` to `.env.local` and fill in your values:

```bash
cp .env.example .env.local
```

Find your keys in Supabase → **Settings → API**:
- `NEXT_PUBLIC_SUPABASE_URL` — your project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — the `anon` public key
- `SUPABASE_SERVICE_ROLE_KEY` — the `service_role` secret key
- `ADMIN_JWT_SECRET` — any random string you choose

### 4. Personalize

Edit `site.config.ts` — this is the only file you need to change. It controls:
- Your name, bio, and profile image
- Site name, URL, and tagline
- SEO metadata and keywords
- Social links (LinkedIn, Twitter, GitHub)
- About section content, focus areas, and principles

Place your profile image in the `public/` folder and update `profileImage` in the config.

### 5. Run locally

```bash
npm run dev
```

Visit `http://localhost:3000` for the blog and `http://localhost:3000/admin` for the dashboard.

### 6. Deploy to Vercel

1. Push to GitHub
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Add the same 4 environment variables from `.env.local`
4. Deploy

Every push to `main` triggers a new deployment automatically.

## Project Structure

```
├── app/
│   ├── page.tsx              # Homepage (hero + latest articles + about)
│   ├── layout.tsx            # Root layout (nav, footer, SEO, JSON-LD)
│   ├── globals.css           # Design tokens, animations, card styles
│   ├── insights/
│   │   ├── page.tsx          # All articles listing
│   │   └── [slug]/page.tsx   # Individual article page
│   ├── admin/
│   │   ├── page.tsx          # Admin dashboard (article list)
│   │   ├── login/page.tsx    # Admin login
│   │   └── articles/
│   │       ├── new/page.tsx  # New article
│   │       └── [id]/page.tsx # Edit article
│   └── api/
│       ├── admin/            # Auth + CRUD + revalidation APIs
│       └── comments/         # Public comments API
├── components/
│   ├── admin/
│   │   └── ArticleEditor.tsx # Markdown editor with live preview
│   ├── Comments.tsx          # Comment form + list
│   ├── ThemeToggle.tsx       # Dark/light mode toggle
│   └── InsightsList.tsx      # Filterable article list
├── lib/
│   ├── articles-supabase.ts  # Article data fetching
│   ├── supabase-admin.ts     # Service role client (bypasses RLS)
│   └── auth.ts               # JWT session management
├── site.config.ts            # ← Your personalization goes here
├── supabase/
│   └── setup.sql             # Database setup script
└── public/
    └── profile.jpg           # Your profile image
```

## Customization

### Colors

Edit the CSS custom properties in `app/globals.css`. The `:root` block controls light mode, `.dark` controls dark mode. Key tokens:

- `--accent` — primary brand color (default: blue)
- `--background` / `--foreground` — base colors
- `--surface` / `--surface-2` — card and input backgrounds
- `--border` / `--border-strong` — border colors

### Article categories

Edit the `CATEGORIES` array in `components/admin/ArticleEditor.tsx` to match your topics.

### Comments

Comments are enabled by default. To disable them, remove the `<Comments />` component from `app/insights/[slug]/page.tsx`.

## License

MIT — use it however you want.
