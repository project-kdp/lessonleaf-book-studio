# LessonLeaf Book Studio

A professional studio for **creating, editing, customising and exporting original educational workbooks, children's activity books and puzzle books** — with both **Automatic Creation** and **Guided Creation** modes.

> **Phase 2 (this build):** customer accounts are live — registration, sign-in/out, password recovery, profile name management, and secure per-user cloud sync of books and pages (device projects migrate into the account on first sign-in; conflicts keep the most recent version; failed deletions retry automatically). The **page editor** is live: open a book, add/duplicate/delete/reorder pages, edit headings, text, writing lines and checklists, switch layouts (classic / two-column / activity), save locally + to the account, and preview the complete book. Still ahead: print-ready PDF export and automatic/AI page generation (the wizard clearly says "coming soon" until they truly work). Nothing is claimed complete unless implemented and tested.

📸 **Design screenshots:** [`docs/screenshots/`](docs/screenshots) — dashboard, My Books, cover template gallery, creation wizard, accounts/settings, page editor and book preview (desktop + mobile). Cover system details: [`docs/COVER_SYSTEM.md`](docs/COVER_SYSTEM.md).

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

Without Supabase env vars the app runs in **guest mode** (books saved only in your browser). With them, accounts and cloud sync are active: sign in and your device projects migrate into your account safely.

## Project structure

```
src/
  main.tsx                 entry + PWA service-worker registration
  App.tsx                  routes
  styles.css               design system
  lib/                     env.ts, supabase.ts (publishable key only)
  context/AuthContext.tsx  session + customer profile (sign up/in/out, recovery)
  context/BooksContext.tsx book state + cloud sync/migration/conflict handling
  features/books/          types, categories, local repository, seed data, cloud mapping, page model
  components/              ui.tsx, BookCover, layout/AppShell (sidebar+topbar)
  pages/                   Dashboard, Books, CreateBook, BookDetail, BookEditor, CoverTemplates, Settings, auth pages, gated Admin
  features/covers/         cover template catalogue (12 designs)
  components/covers/       SVG cover renderer (preview now, PDF later)
supabase/migrations/       SQL migrations (source of truth, mirrored in git)
docs/                      ARCHITECTURE.md · DATABASE.md · DEPLOYMENT.md
```

## Documentation

- **[Architecture & roadmap](docs/ARCHITECTURE.md)** — folder structure, data flow, phase plan, decisions for Product Owner approval.
- **[Three-product strategy](docs/THREE_PRODUCT_STRATEGY.md)** — PO-approved direction: one platform, three separately licensed modules (EduBook · Activity & Puzzle · KDP Publisher), WarriorPlus one-time payments with activation codes, and BYOK AI. Product modules wait until the shared publishing engine is built and this architecture is approved.
- **[Commercial licensing](docs/COMMERCIAL_LICENSING.md)** · **[WarriorPlus integration](docs/WARRIORPLUS_INTEGRATION.md)** · **[BYOK security & usage](docs/BYOK_SECURITY_AND_USAGE.md)** — final PO specs: perpetual V1 licences (`EDUBOOK_V1`/`ACTIVITY_V1`/`PUBLISHER_V1`/`ALL_ACCESS_V1`), IPN/KeyGen/API-V2 design with idempotency and hashed single-use codes, and session-only bring-your-own-key AI (Gemini/OpenAI adapters, usage monitor, no credit wallet).
- **[Database schema](docs/DATABASE.md)** — tables, RLS policies, storage layout, and the proposed Phase 2 tables (assets, exports, generation jobs with quotas).
- **[Deployment (Netlify + Supabase)](docs/DEPLOYMENT.md)** — step-by-step Netlify setup, env vars, auth redirect URLs.
- **[Cover design system](docs/COVER_SYSTEM.md)** — the 12 original SVG templates, structured `CoverConfig`, and PDF-export compatibility.

## Security rules (non-negotiable)

- Only the **publishable (anon) key** is used in the browser, with Row Level Security enforcing per-user access.
- The **service-role key and any AI provider keys are server-only** — never in `VITE_` variables, never committed (`.env.local` is git-ignored).
- AI generation will be **quota-limited**, never unlimited, and nothing generates until limits are agreed.

## Roadmap

- **Phase 1 — Foundation + visual revision (this build):** premium studio design, 12-template cover system, create wizard, local library, PWA config, DB schema + RLS, Netlify config.
- **Phase 2 — Accounts & editor:** Supabase Auth, cloud book sync, page editor, templates.
- **Phase 3 — Generation:** Automatic/Guided content generation behind usage quotas (Edge Functions).
- **Phase 4 — Export:** print-ready PDF export to the private `book-assets` bucket.
- **Later:** offline editing polish, Windows desktop packaging (explicitly *not* in Phase 1).
