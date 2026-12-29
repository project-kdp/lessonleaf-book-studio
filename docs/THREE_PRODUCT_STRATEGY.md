# LessonLeaf — Three-Product Commercial Architecture

_Product Owner decision recorded 27 December 2026. **Status: design for PO approval.**
No product-specific implementation begins until this architecture is reviewed and approved.
Phase 2 (accounts, sync, migration, editor foundation) is already complete and unaffected —
everything below builds on top of it._

## 1. The decision in one page

LessonLeaf is **one central platform** containing **three separately sellable products**,
licensed as modules inside a single application — not three unrelated apps or databases.

| Product | Working name | Audience | What it unlocks |
|---|---|---|---|
| 1 | **LessonLeaf EduBook Studio** | Teachers, tutors, homeschoolers, educational authors | Educational workbooks: English, mathematics, science, reading comprehension, grammar, vocabulary, language learning |
| 2 | **LessonLeaf Activity & Puzzle Studio** | Parents, activity-book authors, KDP creators | Children's activity books, word searches, crosswords, Sudoku, mazes, colouring pages, logic puzzles, brain games |
| 3 | **LessonLeaf KDP Publisher Studio** | KDP authors/publishers | Book covers, interiors, page editing polish, publishing layouts, print formatting, KDP validation, PDF exports |

- **One-time payments only** through WarriorPlus. No compulsory monthly subscriptions.
- Each purchase delivers a **unique activation code** that unlocks the purchased module on the customer's LessonLeaf account.
- A future **All-Access bundle** (single WarriorPlus SKU) grants all three modules.

### Shared core (built once, used by all three products)

Authentication · customer account · book project format · page editor · cover designer ·
export engine · storage · AI integration layer · usage/entitlement management.
Phase 2 delivered the first five of these. The export engine is next (§6).

### How today's categories map to products

| Current category | Product |
|---|---|
| `educational_workbook`, `language_learning` | EduBook Studio |
| `childrens_activity`, `puzzle_book` | Activity & Puzzle Studio |
| Cover designer + PDF/print tooling (any book) | KDP Publisher Studio |

## 2. Licensing & entitlement model

**Principle:** entitlements live on the **server** (database + Edge Functions). The browser
may hide locked features for a clean experience, but every privileged operation re-checks
entitlement server-side — the same rule already documented for admin access: client-side
visibility is never a security boundary, and access is **never** granted based on an email
address or a client-side form alone.

- Product keys: `edubook`, `activity_puzzle`, `kdp_publisher`, `all_access` (bundle → grants the three).
- An **entitlement** is a row linking `user_id → product_key`, sourced from a purchase, with grant/revoke timestamps.
- Refunds/disputes/reversals **revoke** the entitlement (see §3.4).
- ⏳ **PO decision — free tier boundary.** Recommended starting point: free accounts keep
  registration, cloud sync, the manual page editor and basic covers; paid modules unlock
  product template libraries, generation allowances, and (for KDP Publisher) PDF export +
  KDP validation tooling. Confirm before Phase 4 builds gating.

## 3. WarriorPlus integration design

### 3.1 Components

| Piece | Implementation |
|---|---|
| **IPN receiver** | Supabase Edge Function `warriorplus-ipn` (public HTTPS URL) |
| **Key Generation URL** | Supabase Edge Function `warriorplus-keygen` (called by WarriorPlus at sale time) |
| **Purchase records** | `purchases` table (one row per WarriorPlus sale event) |
| **Activation codes** | `activation_codes` table — unique, single-use, stored hashed (§3.3) |
| **Entitlements** | `user_entitlements` table (§2) |
| **Item mapping** | `product_items`: WarriorPlus item identifier → `product_key` |

Exact IPN/KeyGen parameter names will be confirmed against the current WarriorPlus
documentation during implementation and verified with test sales before launch.

### 3.2 Purchase flow

```
Customer buys on WarriorPlus (one-time payment)
        │
        ▼
WarriorPlus ──IPN (server-to-server POST)──▶ warriorplus-ipn Edge Function
        │                                            │ 1. Verify IPN security key (constant-time)
        │                                            │ 2. Idempotency: INSERT purchase (unique sale_id)
        │                                            │    └ duplicate IPN → 200 OK, no-op
        │                                            │ 3. Map item_id → product_key
        │                                            │ 4. Issue activation code (hashed at rest)
        ▼                                            ▼
Key Generation URL ◀── code issued ──▶ purchase + code stored transactionally
        │
        ▼
Customer receives code (WarriorPlus delivery + our confirmation email)
        │
        ▼
Customer signs in → Settings → "Redeem activation code" → entitlement granted
```

The Key Generation URL path gives the buyer their code immediately at checkout;
the IPN path is the system of record and also handles refunds/disputes that arrive later.
Both paths create/redundantly-reference the same purchase record, keyed by WarriorPlus `sale_id`.

### 3.3 Activation codes — security requirements

- Generated server-side with a cryptographically secure random generator (≥128 bits entropy), human-readable grouping.
- **Stored only as a SHA-256 hash** (with a short non-secret lookup prefix); the plaintext is shown to WarriorPlus/the customer exactly once.
- Unique (DB constraint), **single-use**: redemption atomically marks `redeemed_at` + `redeemed_by`; second use is rejected.
- Bound to one product (or credit pack, §4.5) and to its originating purchase.
- Redemption requires an authenticated session and runs as a database RPC with RLS — never a client-side check.
- Codes can be revoked (refund/dispute) and expire if the PO chooses an expiry window. ⏳

### 3.4 Sale events

| WarriorPlus event | Handling |
|---|---|
| Sale (completed) | Record purchase → issue code → (on redemption) grant entitlement |
| Refund | Revoke entitlement for that purchase; mark code revoked even if unredeemed |
| Dispute / chargeback | Same as refund; flag purchase for review |
| Reversal | Same as refund |
| (One-time products → no rebills; handler tolerates unknown events by logging) | — |

All events are processed **idempotently**: each IPN delivery carries the sale identifier;
re-deliveries (WarriorPlus retries IPNs) must never double-grant. HTTPS only; the IPN
security key lives in Edge Function secrets, never in the browser or repo.

### 3.5 What "good" looks like at launch

Test-mode sales for each SKU (3 products + bundle) verified end-to-end: IPN → code →
redemption → module unlock → refund → module lock. Ops can look up any purchase/code in an
admin view (server-side authorisation only).

## 4. AI billing architecture

**Principle:** LessonLeaf supplies the AI through our own backend. Customers never need a
ChatGPT/Gemini/Arena consumer subscription and never see an API key. The layer is
**provider-independent** so providers can be swapped without touching product code.

### 4.1 Gateway

- Edge Functions `ai-generate` (text) and `ai-generate-image`, callable only with a valid user JWT.
- Before any provider call, the gateway verifies: signed in → module entitlement → sufficient allowance. **No check, no spend.**
- Provider adapters behind one internal interface (`generateText`, `generateImage`); first adapter targets an OpenAI-compatible API; Gemini/others can be added later. API keys exist only as Edge Function secrets.
- All output lands in the existing structured page model (`pages.content`), ready for the editor and export engine — AI drafts, humans always review before publishing.

### 4.2 Allowances, usage tracking & costs

- Every user has a **generation allowance** (credits) scoped by product/plan tier. ⏳ PO to set opening numbers.
- **Book-size-based costing:** text generation is priced by planned size (e.g. pages × words-per-page band) so a 100-page workbook costs predictably more than a 12-page mini-book — quoted to the customer *before* generation starts.
- **Image costing:** per-image charge, quoted up front (cover art / illustrations).
- Every spend writes an immutable **usage ledger** entry (user, job, type, provider/model, units, cost, timestamp) — this is the audit trail and powers cost reporting.
- Balance changes are atomic (single database transaction/RPC): no double-spend under retries or double-clicks.

### 4.3 Jobs, retries & failures

Generation runs as tracked **jobs** (`queued → running → succeeded | failed`), never as fire-and-forget:

- Failed jobs retry with backoff (bounded attempts), then fail cleanly.
- A failed job **refunds its allowance** automatically — customers never pay for our errors.
- Partial successes (e.g. 40 of 50 pages generated) keep the finished pages and refund the rest.
- Job history is visible to the customer ("your generations") and to admins.

### 4.4 Cost & admin control

- **Generation cost reporting:** admin dashboard aggregating provider spend vs. allowance issued, by day/product/model — so pricing stays profitable.
- **Administrative credit management:** grant/adjust credits via a server-side admin function (database-backed admin authorisation, audit-logged). Browser-side email lists are *not* sufficient (see §7).

### 4.5 Future credit purchases

Optional one-time **generation credit packs** sold through WarriorPlus as extra SKUs,
fulfilled through the same IPN pipeline (event → credit grant to the redeeming account).
No subscriptions required at any tier.

### 4.6 The deterministic-generation advantage

Not everything needs AI. Word searches, Sudoku, mazes, crosswords and many activity pages
are **algorithmically generatable** — instant, exact, and effectively zero marginal cost.
Activity & Puzzle Studio will use deterministic generators first and AI only where it adds
value (prompts, themes, illustrations). This is a structural cost advantage over AI-only competitors.

## 5. Proposed data model (not yet created — PO approval first)

| Table | Purpose |
|---|---|
| `purchases` | WarriorPlus sale events: `sale_id` (unique), item, product_key, buyer email (record only), event type, raw payload ref, timestamps |
| `activation_codes` | `code_hash` (unique), lookup prefix, product_key/credit amount, purchase FK, status (`issued/redeemed/revoked/expired`), redeemed_by/at |
| `user_entitlements` | user_id, product_key, source purchase/code, granted_at, revoked_at |
| `product_items` | WarriorPlus item identifier → product_key (or credit pack) |
| `ai_jobs` | user, book, type, provider/model, quoted cost, status, attempts, error, result summary |
| `ai_usage_ledger` | immutable spend/refund entries per user |
| `credit_balances` | current allowance per user/product (maintained transactionally with the ledger) |
| `admin_audit_log` | privileged actions (credit grants, manual entitlements) |

RLS: users can read only their own entitlements/ledger/jobs; writes happen via
Edge Functions / security-definer RPCs. No client write access to purchases, codes, or balances.

## 6. Shared publishing engine — the next build (before any product module)

All three products publish through one engine, fed by the existing book/page data model
(the same structures the on-screen editor and cover preview already use):

- **Print-ready PDF export:** cover + interior assembled server-side; trim sizes (including KDP sizes), bleed, margins/safe zones, embedded fonts, image resolution handling.
- **KDP validation:** automated pre-flight — trim/page-count constraints, bleed, file-size and image checks — reported in plain language before export.
- **Export jobs:** queued/retried like AI jobs; finished PDFs stored in the private `book-assets` bucket and delivered via short-lived signed URLs.
- **Direction:** server-side rendering in an Edge Function (Deno) so results are identical for every customer, entitlements can be enforced at export time, and nothing heavy runs on customer devices. (Client-side PDF was rejected: inconsistent output, no enforcement point, poor low-end device experience.)

Building this first means EduBook, Puzzle and KDP modules later are *content and UX* work,
not three separate publishing stacks.

## 7. Security non-negotiables (unchanged, now extended)

- Publishable key + RLS in the browser; **service-role key and all provider/WarriorPlus secrets server-side only** (Edge Function secrets).
- IPN security-key validation, HTTPS, idempotency, single-use hashed codes; never grant access from email or form submissions.
- Admin capabilities (credits, entitlements, cost reports) authorised **on the server** via database-backed roles — `VITE_ADMIN_EMAILS` remains a visibility hint only, never the enforcement mechanism.

## 8. Build sequence & competitive roadmap

| Step | Scope | Gate |
|---|---|---|
| Phase 1 ✅ | Foundation UI, local library, schema + RLS, PWA, covers | Done |
| Phase 2 ✅ | Accounts, cloud sync + migration, page editor foundation | Done (`a7fc121`) |
| **Phase 3 → next** | **Shared publishing engine:** PDF export + KDP validation + export jobs | This document approved |
| Phase 4 | Entitlements + WarriorPlus: IPN, KeyGen URL, activation codes, redemption, module gating, admin purchase view | PO confirms free-tier boundary + SKU prices |
| Phase 5 | AI generation layer: gateway, allowances/ledger, job retries, cost reporting, admin credits; first text generation into the page model | PO confirms allowance numbers + provider shortlist |
| Phase 6 | The three product modules on the shared engine: EduBook content packs · Activity & Puzzle deterministic generators · KDP Publisher polish — plus the All-Access bundle SKU | PO launches per product |
| Later | One-time AI credit packs · team licences · offline polish · desktop app (still deferred per standing constraints) | ⏳ |

**Competitive positioning:** one-time pricing instead of competitor subscriptions;
no "bring your own API key" friction; deterministic puzzle generation for near-zero
marginal cost; KDP-ready export included rather than bolted on; one account/library
feeds all three products, so each module makes the others more valuable.

## 9. Decisions needed from the Product Owner

1. **Free-tier boundary** (§2) — what stays free vs. module-locked.
2. **WarriorPlus catalogue** — product names/prices for the 3 modules + bundle; item identifiers to be created in WarriorPlus.
3. **Generation allowances** — opening credit amounts per tier and book-size price bands (§4.2).
4. **AI provider shortlist** — first adapter target (recommendation: an OpenAI-compatible API for text + images under one contract).
5. **Public HTTPS endpoints** — IPN/KeyGen need the production Netlify domain live first (see DEPLOYMENT.md §2: Supabase Auth URLs + custom SMTP).
6. **Activation-code expiry** — everlasting codes vs. redemption window (§3.3).

*Until these are approved: no product modules, no payment code, no AI calls. The shared
publishing engine (Phase 3) is the only build authorised next, and it needs no payment or
AI decisions to start.*
