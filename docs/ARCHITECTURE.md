# LessonLeaf Book Studio — Architecture

_For Product Owner review. Decisions marked ⏳ need approval before Phase 2 builds on them._

## Verified integrations (27 Dec 2026)

| Integration | Status |
|---|---|
| GitHub repo `project-kdp/lessonleaf-book-studio` | ✅ Exists (public, default branch `main`) |
| Supabase project `lessonleaf-book-studio` (`cckotccawfejquchwdbj`, eu-central-1, Postgres 17) | ✅ `ACTIVE_HEALTHY`, all services healthy |
| Supabase schema | ✅ `initial_schema` migration applied — `profiles`, `books`, `pages` + RLS + private `book-assets` bucket (verified by query) |
| Supabase Auth | Email enabled, sign-up open (defaults — to be configured in Phase 2: site URL / redirect allow-list for the Netlify domain) |

## Stack decisions

- **React + TypeScript + Vite** — fast, typed, trivially portable to Netlify and later to a desktop shell.
- **React Router 7** — client routes: `/` dashboard, `/books`, `/books/new`, `/books/:id`, `/settings`.
- **Supabase JS client with the publishable key only.** Service-role key is reserved for future Edge Functions.
- **Repository pattern for books** (`src/features/books/repository.ts`): Phase 1 implements `localBookRepository` (localStorage, works offline, no credentials needed). Phase 2 adds a Supabase repository behind the same interface — no UI code changes needed.
- **PWA via `vite-plugin-pwa`** — manifest + Workbox service worker precache the app shell; SPA navigation falls back to `index.html` offline. ⏳ _Decision: offline scope is "app shell + local books" in Phase 1; full offline editing/sync is a later phase._
- **Styling:** hand-written design system in `src/styles.css` (design tokens, no CSS framework) — zero runtime cost, full control, works offline. Fonts loaded from Google Fonts with system fallbacks.

## Folder structure

```
src/
  lib/            env.ts (typed env access) · supabase.ts (client factory)
  context/        BooksContext (app-wide book state)
  features/books/ types.ts · categories.ts (the 3 categories) · repository.ts · seed.ts
  components/     ui.tsx (Button/Card/Badge…) · BookCover.tsx · layout/AppShell.tsx
  pages/          one file per route
supabase/migrations/   versioned SQL (mirrors the applied migration)
public/           favicon, PWA icons, _redirects (Netlify SPA fallback)
```

## Create-book flow (implemented)

1. **Creation mode** — Automatic (studio drafts it for you — engine in Phase 2) vs Guided (step-by-step control).
2. **Category** — Educational Workbook · Children's Activity Book · Puzzle Book.
3. **Configure** — title, subtitle, age range, page size (A4/A5/Letter/Square), difficulty, language, page count (8–200), topics, description, cover colour, answer-key toggle — with a **live cover preview**.
4. **Review → Create** — saves a draft (`guided`) or work-in-progress (`automatic`) to the library and opens the book page with next steps.

## Phase plan

| Phase | Scope | Status |
|---|---|---|
| 1 | Foundation UI, local library, DB schema + RLS, PWA shell, Netlify config | ✅ This build (tested: typecheck + production build) |
| 2 | Auth + cloud sync (Supabase repository), page editor, templates | ⏳ Needs PO approval of auth approach |
| 3 | Automatic/Guided generation via Edge Functions **with per-user quotas** | ⏳ Needs PO approval of quota numbers & provider |
| 4 | PDF/print export to `book-assets` storage | ⏳ |
| Later | Offline editing polish, Windows desktop app (Tauri/Electron — TBD) | ⏳ Not started, per instructions |

## Rules honoured

No paid services added · no Vercel-specific features · no desktop packaging yet · no unlimited AI (generation doesn't exist yet and will be quota-gated by design — see DATABASE.md § generation_jobs) · no secrets in the repo.

## Security note — administrator visibility vs. authorisation

`VITE_ADMIN_EMAILS` only controls whether the `/admin` diagnostics page is *shown* in the browser. It is a frontend visibility restriction, **not a security boundary**: client-side configuration is readable by anyone. All future privileged operations must enforce authorisation server-side (Supabase Row Level Security and/or Edge Functions checking the caller's JWT) — never rely on browser-side checks.
