# LessonLeaf — Three-Product Commercial Architecture

_Product Owner decision recorded 27 December 2026. **Status: design for PO approval.**
No product-specific implementation begins until this architecture is reviewed and approved.
Phase 2 (accounts, sync, migration, editor foundation) is already complete and unaffected —
everything below builds on top of it._

> **⚠️ Revision — 27 Dec 2026 (final PO specification).** The AI-credit/wallet model
> sketched in §4 below is **superseded** by **BYOK (bring your own AI key)**:
> customers supply their own Gemini/OpenAI API keys, pay their provider directly,
> and LessonLeaf keeps no AI credit wallet. Product codes are now **`EDUBOOK_V1`,
> `ACTIVITY_V1`, `PUBLISHER_V1`, `ALL_ACCESS_V1`** with perpetual major-version
> licences. Normative detail: [`COMMERCIAL_LICENSING.md`](COMMERCIAL_LICENSING.md) ·
> [`WARRIORPLUS_INTEGRATION.md`](WARRIORPLUS_INTEGRATION.md) ·
> [`BYOK_SECURITY_AND_USAGE.md`](BYOK_SECURITY_AND_USAGE.md). §4/§8/§9 below are
> updated to match; anything still mentioning allowances/credits is historical.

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

- Product keys: `EDUBOOK_V1`, `ACTIVITY_V1`, `PUBLISHER_V1`, `ALL_ACCESS_V1` (bundle purchase → grants the three product entitlements, each sourced to that purchase). Licences are perpetual for the purchased major version; bug/security/minor updates included, major upgrades sold separately (see COMMERCIAL_LICENSING.md §1).
- An **entitlement** is a row linking `user_id → product_key`, sourced from a purchase, with grant/revoke timestamps.
- Refunds/disputes/reversals **revoke** the entitlement (see §3.4).
- ⏳ **PO decision — free tier boundary.** Recommended starting point: free accounts keep
  registration, cloud sync, the manual page editor and basic covers; paid modules unlock
  product template libraries, BYOK AI generation, and (for KDP Publisher) PDF export +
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
- Bound to one product and to its originating purchase (and purchase email — see the final licensing spec).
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

## 4. AI: BYOK (bring your own AI key)

**Principle:** LessonLeaf supplies the AI through our own backend. Customers never need a
ChatGPT/Gemini/Arena consumer subscription and never see an API key. The layer is
**provider-independent** so providers can be swapped without touching product code.

### 4.1–4.3 BYOK model (supersedes the credit design)

Full specification: [`BYOK_SECURITY_AND_USAGE.md`](BYOK_SECURITY_AND_USAGE.md). Summary:

- **No LessonLeaf AI subscription, no credit wallet.** Customers connect their own
  **Google Gemini** or **OpenAI** API key and pay their provider directly; copy explains
  API billing is separate from ChatGPT Plus / Gemini Advanced consumer subscriptions.
- **Session-only keys (first implementation):** the key lives only in application
  memory, is sent per request to protected Edge Functions, and is never persisted
  (no database, no `localStorage`, no logs). Disconnect clears it immediately.
  Encrypted storage only after a separate security review.
- Edge Functions verify session + module entitlement before any provider call;
  provider adapters sit behind one common interface (Gemini/OpenAI first).
- An append-only **usage monitor** records provider, model, job, operation, units,
  status, timestamp and estimated cost where reliable — transparency, not billing.
- Everything deterministic (editor, covers, templates, local projects, puzzle
  algorithms, rule-based generation, PDF export) works with **no key at all** (§4.6, §6).

### 4.6 The deterministic-generation advantage

Not everything needs AI. Word searches, Sudoku, mazes, crosswords and many activity pages
are **algorithmically generatable** — instant, exact, and effectively zero marginal cost.
Activity & Puzzle Studio will use deterministic generators first and AI only where it adds
value (prompts, themes, illustrations). This is a structural cost advantage over AI-only competitors.

## 5. Proposed data model (not yet created — PO approval first)

| Table | Purpose |
|---|---|
| `purchases` | WarriorPlus sale events: `sale_id` (unique), item, product_key, buyer email (record only), event type, raw payload ref, timestamps |
| `activation_codes` | `code_hash` (unique), lookup prefix, product_key, purchase FK, status (`issued/redeemed/revoked/expired`), redeemed_by/at |
| `user_entitlements` | user_id, product_key, source purchase/code, granted_at, revoked_at |
| `product_items` | WarriorPlus item identifier → product_key (real item numbers only — see integration spec) |
| `ai_jobs` | user, book, type, provider/model, quoted cost, status, attempts, error, result summary |
| `ai_usage_log` | BYOK usage monitor: user, provider, model, job, operation, units/tokens, status, estimated cost where reliable, timestamp (append-only; **no wallet**) |
| `admin_audit_log` | privileged actions (manual entitlement changes, code recovery reissues) |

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
- Admin capabilities (entitlements, purchase lookups, usage reports) authorised **on the server** via database-backed roles — `VITE_ADMIN_EMAILS` remains a visibility hint only, never the enforcement mechanism.

## 8. Build sequence & competitive roadmap

| Step | Scope | Gate |
|---|---|---|
| Phase 1 ✅ | Foundation UI, local library, schema + RLS, PWA, covers | Done |
| Phase 2 ✅ | Accounts, cloud sync + migration, page editor foundation | Done (`a7fc121`) |
| **Phase 3 → next** | **Shared publishing engine:** PDF export + KDP validation + export jobs | This document approved |
| Phase 4 | Licensing + WarriorPlus: entitlements (`EDUBOOK_V1`/`ACTIVITY_V1`/`PUBLISHER_V1`/`ALL_ACCESS_V1`), IPN, KeyGen URL, hashed activation codes, redemption, module gating, admin purchase view | PO confirms free-tier boundary + SKU prices |
| Phase 5 | BYOK AI layer: protected Edge Functions, Gemini + OpenAI adapters, session-only keys, usage monitor; first generation into the page model | PO approves BYOK security spec |
| Phase 6 | The three product modules on the shared engine: EduBook content packs · Activity & Puzzle deterministic generators · KDP Publisher polish — plus the All-Access bundle SKU | PO launches per product |
| Later | Team licences · optional encrypted BYOK storage (only after separate security review) · offline polish · desktop app (still deferred per standing constraints) | ⏳ |

**Competitive positioning:** one-time pricing instead of competitor subscriptions;
honest BYOK AI — pay your provider directly, never forced into a LessonLeaf AI
subscription; deterministic puzzle generation for near-zero
marginal cost; KDP-ready export included rather than bolted on; one account/library
feeds all three products, so each module makes the others more valuable.

## 9. Decisions needed from the Product Owner

1. **Free-tier boundary** (§2) — what stays free vs. module-locked.
2. **WarriorPlus catalogue** — product names/prices for the 3 modules + bundle; item identifiers to be created in WarriorPlus.
3. **BYOK scope** — session-only keys for the first implementation (recommended; spec §2), Gemini + OpenAI as the first adapters (fixed by the final spec).
4. **Licence versioning** — V1 perpetual licences now; how future V2 upgrades are packaged/priced (§1 of the licensing spec).
5. **Public HTTPS endpoints** — IPN/KeyGen need the production Netlify domain live first (see DEPLOYMENT.md §2: Supabase Auth URLs + custom SMTP).
6. **Activation-code expiry** — everlasting codes vs. redemption window (§3.3).

*Until these are approved: no product modules, no payment code, no AI calls. The shared
publishing engine (Phase 3) is the only build authorised next, and it needs no payment or
AI decisions to start.*
