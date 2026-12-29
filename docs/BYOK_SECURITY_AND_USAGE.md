# LessonLeaf — BYOK AI Security & Usage Specification

_Final PO specification, 27 December 2026. **Supersedes** the earlier AI-credit/wallet
model in `THREE_PRODUCT_STRATEGY.md` §4: there is no LessonLeaf AI subscription and no
purchased AI credit wallet. Customers bring their own AI provider key (BYOK) and pay
their provider directly._

## 1. Model

- Customers supply their **own API credentials** for online AI generation.
- Initial provider adapters: **Google Gemini** and **OpenAI**; more providers later via the common adapter interface (§4).
- LessonLeaf sells **software licences only** (WarriorPlus one-time payments). AI usage charges are billed by the customer's chosen provider, under the customer's own provider account.
- Customer-facing copy must explain — plainly — that **API billing is separate from consumer AI subscriptions**: an API key is not a ChatGPT Plus / Gemini Advanced subscription, and LessonLeaf does not require buying either.
- **No LessonLeaf-owned AI credits are used** in this model, and there is no purchased credit wallet to implement.

## 2. API key handling — session-only (first implementation)

The customer enters their API key in LessonLeaf Settings. For the initial BYOK
implementation the key is **session-only**:

1. Held only in **application memory** (in-page state) for the current tab session.
2. Submitted per AI request over HTTPS (request body) to the protected Edge Function (§3), which uses it for that request and then discards it.
3. **Never persisted** — not in the database, not in `localStorage`/`sessionStorage`/cookies, not in logs, not in URLs or analytics.

Consequences the UX must state honestly: closing the tab (or disconnecting) forgets the
key and the customer pastes it again next session. Encrypted credential storage may be
considered only after a separate security review — it is **not** part of the first implementation.

## 3. Protected server-side AI functions

All AI requests go through Edge Functions (`ai-generate`, `ai-generate-image`):

- Require a valid LessonLeaf session (user JWT) and the relevant **module entitlement** (generation is a licensed feature; the function checks, never the client alone).
- Receive the customer's BYOK key for that single request; use it only to call the chosen provider; **discard immediately afterwards**.
- Never log the key (request/response scrubbing), never echo it back, never store it, never expose one customer's credentials to another.
- Enforce per-user rate limits; validate provider/model allow-lists; sanitise provider errors before returning them to the client.
- Customer API keys are **not** LessonLeaf secrets and must never be committed to GitHub, baked into frontend code, or written to application logs — the standing repo rule, with zero exceptions.

**Disconnect:** Settings offers one-tap disconnect per provider, which clears the
in-memory key immediately and blocks further calls until reconnected.

## 4. Provider adapter architecture

One common interface; the book/generation engine depends only on it:

```
AiProviderAdapter
  generateText(request)   → text + usage metadata
  generateImage(request)  → image(s) + usage metadata   (where supported)
  listModels()            → selectable models           (where supported)
  estimateCost(usage)     → estimated USD where reliable (optional)
```

- Adapters: `GeminiAdapter`, `OpenAIAdapter` initially; adding a provider = adding an adapter, no engine changes.
- Provider configuration (endpoints, model lists, pricing tables) lives in server-side config, **separate** from book content and from user entitlements.
- The customer picks provider + model per generation; defaults are sensible but explicit.
- Output always lands in the structured page model (`pages.content`) for editor review — AI drafts, humans publish.

## 5. Usage monitoring (no wallet)

Every AI operation is recorded in an **AI usage monitor** (`ai_usage_log`):

| Field | Meaning |
|---|---|
| `user_id`, `book_id` (nullable), `job_id` | Who/what the call was for |
| `provider`, `model` | e.g. `google` / `openai`, model name |
| `operation` | `text` / `image` / `test-connection` |
| `units` / tokens | Usage units or tokens where the provider reports them |
| `status` | `succeeded` / `failed`, with sanitised error code |
| `estimated_cost` | Provider cost estimate **only where reliable** (versioned pricing tables); otherwise `null` with units still recorded |
| `created_at` | Request timestamp |

Rules: the log is append-only; users can read their own history in Settings ("AI usage");
admins aggregate it server-side. There is **no balance, no wallet, no credit purchase** —
the monitor exists for transparency and support, while billing happens entirely between
the customer and their provider. UI copy says so wherever usage is shown.

## 6. Offline & non-AI features (no key required)

Everything deterministic works with **no API key at all**:

- Book editing and page management (the Phase 2 editor)
- Cover design and templates
- Local project management (guest mode + synced library)
- Supported **puzzle algorithms** (word search, Sudoku, mazes, crosswords, …)
- **Rule-based educational activity generation**
- PDF export (when the publishing engine lands)

Standing rule: **never send a task to an AI provider when a deterministic local engine
can do it** — faster, exact, free for the customer, and private.

## 7. Failure handling

| Failure | Behaviour |
|---|---|
| No key connected | Generation buttons explain "connect your AI provider key" and deep-link to Settings; everything else keeps working |
| Invalid/revoked key (provider 401/403) | Friendly message ("that key was rejected — check it in Settings"); logged as failed `test-connection`/generate; key not retried in a loop |
| Provider rate limit / quota (429) | Backoff-aware message; job marked failed with reason; suggestion to try again or switch model/provider |
| Provider outage / 5xx | Job failed cleanly, partial results kept where pages completed; retry button offered |
| User disconnects mid-job | In-flight call finishes or fails safely; key already gone from memory; no further calls |
| Malformed AI output | Validated against the page model before insert; invalid blocks rejected with a visible warning, never silently published |

No financial remediation exists in BYOK (no wallet to refund) — failures are explained
honestly, including that any provider-side charge for a failed call is between the
customer and their provider (providers generally don't charge for failed requests;
LessonLeaf never hides this distinction).

## 8. Security checklist (release-blocking)

- [ ] Keys never in frontend source, `localStorage`, database, logs, URLs, error messages or analytics
- [ ] Keys travel only: browser memory → HTTPS body → Edge Function → provider (single request, then discarded)
- [ ] Edge Functions authenticate the user and verify module entitlement before any provider call
- [ ] Per-user rate limiting; provider/model allow-lists; sanitised errors
- [ ] Disconnect clears the key immediately; tab close forgets it (session-only is stated in UI copy)
- [ ] One customer's key/usage is never visible to another customer (RLS on `ai_usage_log`)
- [ ] Connection test works without generating content or charging the provider

## 9. Acceptance criteria

- [ ] Connect a Gemini key and an OpenAI key (test-connection succeeds; no content generated, ideally no chargeable call).
- [ ] Generate text with each provider into a book page; output appears in the editor model; usage row recorded with provider/model/units.
- [ ] Invalid key → clear message, failed usage row, no crash, no key in logs (verified by log inspection).
- [ ] Disconnect → key gone (generation blocked with explanation); reload tab → key not remembered (session-only proven).
- [ ] Full non-AI workflow (edit, covers, templates, local projects, puzzle generators, PDF when available) works with no key connected.
- [ ] Usage history visible in Settings with provider, model, operation, status, timestamp and estimated cost where reliable — with copy stating the provider bills the customer directly.
- [ ] Adding a third provider requires only a new adapter (interface unchanged).
- [ ] Security checklist §8 fully green; evidence (screenshots, log excerpts, usage rows) attached to the PR.

## 10. Explicitly out of scope

LessonLeaf AI subscriptions or credit wallets · storing API keys (until a separate
security review approves encrypted storage) · requiring ChatGPT Plus / Gemini Advanced ·
sending deterministic tasks to AI providers · exposing keys to logs, other customers, or the frontend bundle.
