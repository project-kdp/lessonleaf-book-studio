# LessonLeaf Book Studio — Database

Project: Supabase `lessonleaf-book-studio` · ref `cckotccawfejquchwdbj` · Postgres 17 · region eu-central-1.
Migration source of truth: [`supabase/migrations/20261227000000_initial_schema.sql`](../supabase/migrations/20261227000000_initial_schema.sql) (applied 27 Dec 2026, verified).

## Tables (applied in Phase 1)

### `profiles`
One row per user, auto-created by a trigger on `auth.users`.
`id` (FK → auth.users), `display_name`, `avatar_url`, `plan` (`free|pro|team`), `created_at`, `updated_at`.

### `books`
`id`, `user_id` (FK, cascade), `title` (1–200 chars), `subtitle`, `category` ∈ (`educational_workbook`, `childrens_activity`, `puzzle_book`, `language_learning`) — language category added by the `add_language_learning_category` migration (applied 27 Dec 2026), `creation_mode` ∈ (`automatic`, `guided`, `manual`), `status` ∈ (`draft`, `in_progress`, `ready`, `archived`), `age_range`, `page_count` (1–500), `page_size` ∈ (`A4`, `A5`, `Letter`, `Square`), `language`, `difficulty` ∈ (`easy`, `medium`, `hard`, `mixed`), `description`, `cover_config` jsonb — structured cover design `{templateId, author, publisher, paletteId, showAgeBadge}` shared by the on-screen preview and the future PDF exporter (see docs/COVER_SYSTEM.md), `settings` jsonb, timestamps. Indexes on `(user_id, updated_at desc)` and `(user_id, category)`.

### `pages`
`id`, `book_id` (FK cascade), `user_id` (denormalised for simple RLS), `page_number` (unique per book), `page_type`, `title`, `content` jsonb, timestamps.

## Security — Row Level Security

RLS is **enabled on every table**; `anon` has no grants. Authenticated users can only touch their own rows:

- `profiles`: read/update where `auth.uid() = id`
- `books` / `pages`: full CRUD where `auth.uid() = user_id`
- Storage bucket **`book-assets`** (private): objects stored as `<user_id>/…`; storage policies enforce the same folder rule
- `updated_at` maintained by trigger; new users get a profile via `handle_new_user()` trigger

## Proposed for later phases (⏳ PO approval — not yet created; see THREE_PRODUCT_STRATEGY.md §5)

| Table | Purpose |
|---|---|
| `assets` | Uploaded/generated images per book (storage path, mime, size) |
| `exports` | PDF/export jobs: format, status, storage path, timestamps |
| `purchases` | WarriorPlus sale events — `sale_id` unique (idempotency), item → product mapping, event type (sale/refund/dispute/reversal) |
| `activation_codes` | One-time codes linking purchases to accounts: hash-only storage, single-use redemption, revocation on refund |
| `user_entitlements` | Which of the three products (+ bundle) each account has unlocked, and the purchase that granted it |
| `ai_jobs` | BYOK generation jobs with `user_id`, `book_id`, provider/model, status, attempts, error — recorded for the usage monitor; entitlement checked in Edge Functions before any provider call (customers pay their own provider; **no credit wallet**) |
| `ai_usage_log` | Append-only BYOK usage monitor: provider, model, operation, units/tokens, success/failure, timestamp, estimated provider cost where reliable |
| `admin_audit_log` | Privileged actions (manual entitlement changes, code-recovery reissues) — server-side authorisation only |

Auth note: email sign-up is enabled by default. Before Phase 2 accounts launch, set the Supabase Auth **Site URL** to the Netlify production URL and add `http://localhost:5173/**` + the Netlify domain to the redirect allow-list (see DEPLOYMENT.md).
