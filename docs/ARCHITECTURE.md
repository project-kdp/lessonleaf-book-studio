# LessonLeaf Book Studio — Architecture

_For Product Owner review. Commercial architecture (three products, WarriorPlus, AI billing): see [`THREE_PRODUCT_STRATEGY.md`](THREE_PRODUCT_STRATEGY.md) — PO approval required before product modules are built._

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
- **Repository pattern for books** (`src/features/books/repository.ts`): `localBookRepository` (localStorage, works offline) plus the Phase 2 cloud sync layer (`src/features/books/cloud.ts`) behind the same interface — signed-out guest mode and signed-in sync share one UI.
- **PWA via `vite-plugin-pwa`** — manifest + Workbox service worker precache the app shell; SPA navigation falls back to `index.html` offline. ⏳ _Decision: offline scope is "app shell + local books" in Phase 1; full offline editing/sync is a later phase._
- **Styling:** hand-written design system in `src/styles.css` (design tokens, no CSS framework) — zero runtime cost, full control, works offline. Fonts loaded from Google Fonts with system fallbacks.

## Folder structure

```
src/
  lib/            env.ts (typed env access) · supabase.ts (client factory) · profile.ts
  context/        AuthContext (session + profile) · BooksContext (books + cloud sync)
  features/books/ types · categories · repository · seed · cloud.ts (row mapping) · pages.ts (editor page model)
  features/covers/ 12-template cover catalogue + SVG renderer (BookCoverArt)
  components/     ui.tsx · BookCover · covers/ · layout/AppShell · AuthLayout
  pages/          Dashboard, Books, CreateBook, BookDetail, BookEditor, CoverTemplates, Settings, auth pages, gated Admin
supabase/migrations/   versioned SQL (mirrors the applied migrations)
public/           favicon, PWA icons, _redirects (Netlify SPA fallback)
```

## Create-book flow (implemented)

1. **Creation mode** — Automatic (studio drafts it for you — AI layer in a later phase; UI is honest future-tense until then) vs Guided (step-by-step control).
2. **Category** — Educational Workbook · Children's Activity Book · Puzzle Book.
3. **Configure** — title, subtitle, age range, page size (A4/A5/Letter/Square), difficulty, language, page count (8–200), topics, description, cover colour, answer-key toggle — with a **live cover preview**.
4. **Review → Create** — saves a draft (`guided`) or work-in-progress (`automatic`) to the library and opens the book page with next steps.

## Phase plan

| Phase | Scope | Status |
|---|---|---|
| 1 | Foundation UI, local library, DB schema + RLS, PWA shell, Netlify config | ✅ Done |
| 2 | Auth + cloud sync/migration, page editor foundation, profile-on-signup trigger | ✅ Done (`a7fc121`) |
| 3 | **Shared publishing engine** — print-ready PDF export + KDP validation + export jobs (one engine for all three products) | ⏳ Next build, after PO approves the strategy doc |
| 4 | Licensing + WarriorPlus — entitlements (`EDUBOOK_V1`/`ACTIVITY_V1`/`PUBLISHER_V1`/`ALL_ACCESS_V1`), IPN, KeyGen URL, hashed activation codes, redemption, module gating | ⏳ Needs PO free-tier boundary + SKU prices |
| 5 | BYOK AI layer — protected Edge Functions, Gemini + OpenAI adapters, session-only customer keys, usage monitor (no credit wallet) | ⏳ Needs PO approval of BYOK spec |
| 6 | Three product modules on the shared engine (EduBook · Activity & Puzzle · KDP Publisher) + All-Access bundle | ⏳ After Phases 3–5 |
| Later | Team licences, optional encrypted BYOK storage (only after separate security review), offline polish, Windows desktop app (TBD) | ⏳ Not started, per instructions |

Full commercial design and competitive roadmap: [`THREE_PRODUCT_STRATEGY.md`](THREE_PRODUCT_STRATEGY.md). Normative specs: [`COMMERCIAL_LICENSING.md`](COMMERCIAL_LICENSING.md) · [`WARRIORPLUS_INTEGRATION.md`](WARRIORPLUS_INTEGRATION.md) · [`BYOK_SECURITY_AND_USAGE.md`](BYOK_SECURITY_AND_USAGE.md).

## Rules honoured

No paid services added · no Vercel-specific features · no desktop packaging yet · no unlimited AI (generation doesn't exist yet and will be quota-gated by design — see DATABASE.md § generation_jobs) · no secrets in the repo.

## Security note — administrator visibility vs. authorisation

`VITE_ADMIN_EMAILS` only controls whether the `/admin` diagnostics page is *shown* in the browser. It is a frontend visibility restriction, **not a security boundary**: client-side configuration is readable by anyone. All future privileged operations must enforce authorisation server-side (Supabase Row Level Security and/or Edge Functions checking the caller's JWT) — never rely on browser-side checks.
