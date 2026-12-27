# LessonLeaf Book Studio

A professional studio for **creating, editing, customising and exporting original educational workbooks, children's activity books and puzzle books** — with both **Automatic Creation** and **Guided Creation** modes.

> **Phase 1 (this build):** application foundation — dashboard, sidebar navigation, My Books library, Create New Book wizard (mode → category → configure → review), responsive layout, PWA shell, Supabase schema with security policies, and Netlify-ready deployment. Page editor, PDF export, accounts and AI generation arrive in later phases (see Roadmap). Nothing is claimed complete unless implemented and tested.

## Tech stack

| Layer | Choice |
|---|---|
| App | React 19 + TypeScript + Vite 6 |
| Routing | React Router 7 |
| Backend | Supabase (Postgres 17, Auth, Storage) — schema applied, RLS on |
| PWA | `vite-plugin-pwa` (manifest, service worker, offline shell) |
| Icons | Lucide |
| Hosting | Netlify (via GitHub) — no Vercel-specific features |

## Quick start

```bash
npm install
cp .env.example .env.local   # fill in your Supabase URL + publishable key
npm run dev                  # http://localhost:5173
npm run build                # production build → dist/
npm run preview              # serve the production build
```

Without Supabase env vars the app runs in **local demo mode** (books saved in your browser). With them, the Supabase client connects; book sync to accounts lands in Phase 2.

## Project structure

```
src/
  main.tsx                 entry + PWA service-worker registration
  App.tsx                  routes
  styles.css               design system
  lib/                     env.ts, supabase.ts (publishable key only)
  context/BooksContext.tsx book state (repository pattern)
  features/books/          types, categories, local repository, seed data
  components/              ui.tsx, BookCover, layout/AppShell (sidebar+topbar)
  pages/                   Dashboard, Books, CreateBook, BookDetail, Settings
supabase/migrations/       SQL migrations (source of truth, mirrored in git)
docs/                      ARCHITECTURE.md · DATABASE.md · DEPLOYMENT.md
```

## Documentation

- **[Architecture & roadmap](docs/ARCHITECTURE.md)** — folder structure, data flow, phase plan, decisions for Product Owner approval.
- **[Database schema](docs/DATABASE.md)** — tables, RLS policies, storage layout, and the proposed Phase 2 tables (assets, exports, generation jobs with quotas).
- **[Deployment (Netlify + Supabase)](docs/DEPLOYMENT.md)** — step-by-step Netlify setup, env vars, auth redirect URLs.

## Security rules (non-negotiable)

- Only the **publishable (anon) key** is used in the browser, with Row Level Security enforcing per-user access.
- The **service-role key and any AI provider keys are server-only** — never in `VITE_` variables, never committed (`.env.local` is git-ignored).
- AI generation will be **quota-limited**, never unlimited, and nothing generates until limits are agreed.

## Roadmap

- **Phase 1 — Foundation (this build):** studio shell, create wizard, local library, PWA config, DB schema + RLS, Netlify config.
- **Phase 2 — Accounts & editor:** Supabase Auth, cloud book sync, page editor, templates.
- **Phase 3 — Generation:** Automatic/Guided content generation behind usage quotas (Edge Functions).
- **Phase 4 — Export:** print-ready PDF export to the private `book-assets` bucket.
- **Later:** offline editing polish, Windows desktop packaging (explicitly *not* in Phase 1).
