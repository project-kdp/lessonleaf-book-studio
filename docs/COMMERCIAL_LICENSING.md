# LessonLeaf — Commercial Licensing Specification

_Final PO specification, 27 December 2026. Supersedes earlier proposed subscription /
unlimited-AI / bundled-credit models. Implementation follows the shared foundation
(publishing engine) and PO approval of this document — see `THREE_PRODUCT_STRATEGY.md` §8._

## 1. Commercial policy

- Three independently licensed products sold through **WarriorPlus**, plus a bundle:
  **EduBook Studio V1 · Activity & Puzzle Studio V1 · KDP Publisher Studio V1 · Complete Suite V1**.
- **One-time payments only.** No recurring subscriptions are sold or processed inside LessonLeaf.
- A purchase grants a **perpetual licence to that major version** of the product.
- **Included free with every licence:** bug fixes, security updates, minor updates.
- **Separate purchase:** major commercial upgrades (e.g. a future V2).
- A technical patch release must **never** revoke existing access; existing version
  entitlements are always preserved.

### Licence versions vs. software versions

Two different numbering systems — never conflated:

| Kind | Example | Meaning |
|---|---|---|
| Commercial licence version | `EDUBOOK_V1` | The sold major version a customer owns forever |
| Internal software version | app `0.1.0`, patch `0.1.1` | Engineering releases; patches/minors ship to all licensees of the current major version |

A future `EDUBOOK_V2` is a new product code and may be sold as a new purchase or an
upgrade SKU; owning V1 continues to work exactly as before.

## 2. Product catalogue & entitlements

Required product codes (fixed strings, used in code, database and WarriorPlus mapping):

| Code | Grants |
|---|---|
| `EDUBOOK_V1` | EduBook Studio (educational workbooks, language learning) |
| `ACTIVITY_V1` | Activity & Puzzle Studio (activity books, word searches, Sudoku, mazes, crosswords, colouring, logic puzzles) |
| `PUBLISHER_V1` | KDP Publisher Studio (covers, interiors, print formatting, KDP validation, PDF export) |
| `ALL_ACCESS_V1` | **All three** product entitlements (one bundle purchase → three grants, each sourced to that purchase) |

Rules:

- **Accumulation:** multiple valid purchases accumulate on one account, forever.
- **Provenance:** every entitlement records the purchase that granted it. Revoking one
  purchase removes **only** the entitlements sourced to that purchase — entitlements from
  other valid purchases are never affected.
- **Effective access** for a product = an `active` entitlement row exists for that product
  code (directly, or via an `ALL_ACCESS_V1` purchase).

## 3. Entitlement system

### 3.1 Entities & relationships

```
auth.users ──1:1── profiles
    │
    └────< user_entitlements >──── purchases        (source_purchase_id)
                    │  product_key ∈ {EDUBOOK_V1, ACTIVITY_V1, PUBLISHER_V1}
                    │  status ∈ {active, suspended, revoked}
    purchases ──1:n── activation_codes              (recovery may void + reissue)
    purchases ──1:n── purchase_events / audit       (IPN history, grants, revokes)
    users ──────< activation_attempts               (rate limiting + audit)
```

| Table | Key columns | Notes |
|---|---|---|
| `purchases` | `id`, `provider` (`warriorplus`), `sale_id` **unique**, `item_id` (WarriorPlus), `product_key`, `buyer_email`, `status`, `raw_payload` jsonb (sanitised, no secrets), timestamps | System of record for every sale event |
| `activation_codes` | `id`, `purchase_id` FK, `code_hash` **unique**, `code_prefix` (support lookup only), `product_key` snapshot, `status`, `redeemed_by`, `redeemed_at`, `expires_at` nullable | Plaintext codes are **never stored** |
| `user_entitlements` | `id`, `user_id`, `product_key`, `source_purchase_id`, `status`, `granted_at`, `revoked_at` | Unique active grant per (user, product, source purchase) |
| `product_items` | `item_id` (WarriorPlus, unique), `product_key` | Filled from the **actual** WarriorPlus catalogue at setup — no invented item numbers |
| `activation_attempts` | `user_id`, `ip_hash`, `success`, timestamps | Rate limiting + audit trail |

RLS: users may read only their own entitlements. All writes to `purchases`,
`activation_codes` and `user_entitlements` happen through Edge Functions /
security-definer RPCs — **no client write access, ever**.

### 3.2 State transitions

**Purchase** (`purchases.status`):
`pending → completed → refunded → reversed` · `completed → disputed → (completed | refunded)`
Terminal-ish states (refunded/reversed) revoke their entitlements; a reversal after a
refund restores them (see `WARRIORPLUS_INTEGRATION.md` §4).

**Activation code** (`activation_codes.status`):
`issued → redeemed` (terminal) · `issued → revoked` (refund/dispute/recovery reissue) ·
`issued → expired` (only if PO later enables expiry windows — §6.6 of strategy doc).

**Entitlement** (`user_entitlements.status`):
`active → suspended` (dispute filed) `→ active` (dispute won / reversal) · `active|suspended → revoked` (refund/chargeback lost).

### 3.3 Activation workflow (normative)

1. WarriorPlus creates a sale.
2. The Key Generation endpoint processes the purchase request.
3. A unique activation code is associated with the sale and product.
4. The IPN confirms the purchase status.
5. The customer receives the activation information through WarriorPlus fulfilment.
6. The buyer creates a LessonLeaf account **using the purchase email**.
7. The buyer verifies that email address (Supabase email confirmation).
8. The buyer redeems the activation code in Settings.
9. The system verifies purchase (completed), product, code (single-use, unused) and status.
10. The product entitlement is granted to the signed-in, email-verified account.

**Binding:** a code is bound to its original sale **and** the purchase email. Redemption
requires the signed-in account's **verified** email to match the purchase email
(case-insensitive). Access is never granted on email alone — the code *and* the verified,
matching account are both required.

### 3.4 Code security rules

- Generated with a cryptographically secure RNG; ≥128 bits entropy; grouped for readability.
- Stored **only as a SHA-256 hash** (+ non-secret prefix for support lookups). Plaintext exists once: in the KeyGen response to WarriorPlus.
- **One-time use:** redemption is a single atomic transaction (mark redeemed + grant entitlements + audit). Replay is rejected.
- **Rate limiting:** failed redemption attempts are counted per user/IP; after a small threshold the endpoint cools down exponentially. Every attempt (success or failure) is audit-logged.
- **Recovery of lost codes:** only after independent sale verification (WarriorPlus API V2, §3 of the integration doc): void the lost code, issue a replacement bound to the same purchase, deliver via WarriorPlus/secure channel. If the code was already redeemed, recovery is simply signing in — the entitlement is already on the account.
- **Audit trail:** every grant, revocation, suspension, restoration, redemption and recovery is written to the audit log with actor (system/user/admin), timestamp and sale reference.

## 4. Free vs. licensed boundary

Free accounts (no purchase): registration, cloud sync, manual page editor, cover basics,
local projects, deterministic generators where shipped without a module. Licensed modules
unlock their product tooling (EduBook generation/templates, Activity & Puzzle generators,
Publisher PDF export + KDP validation) with **server-side enforcement** — the client only
hides what the server would reject anyway. Exact boundary per feature is fixed during
Phase 4 implementation and reviewed against this section.

## 5. Failure handling

| Failure | Behaviour |
|---|---|
| Duplicate IPN delivery | Idempotent no-op (unique `sale_id`); never a duplicate entitlement |
| IPN arrives before KeyGen (ordering race) | Purchase row created/upgraded in place; code issuance still single-owner by `sale_id` |
| Refund before redemption | Code revoked; redemption thereafter rejected with a clear message |
| Refund after redemption | That purchase's entitlements revoked; other purchases untouched; user notified in-app |
| Wrong-email redemption attempt | Rejected, rate-limited, audit-logged; code remains valid for the rightful buyer |
| Brute-force guessing | Rate limit + lockout backoff; hashes make offline guessing useless without the DB |
| DB/Edge timeout mid-redemption | Transaction rolls back entirely — code is never consumed without its grant |

## 6. Acceptance criteria

- [ ] Each WarriorPlus SKU (3 products + bundle) maps via `product_items` to exactly one product code; no invented item numbers.
- [ ] E2E per SKU: sale → code issued (hash stored) → buyer registers with purchase email → verifies email → redeems → module unlocked.
- [ ] Redeeming the same code twice: second attempt rejected; entitlement granted exactly once.
- [ ] Redeeming with a different (even verified) email: rejected + rate-limited + audited.
- [ ] Bundle purchase grants all three entitlements, each traceable to the bundle purchase.
- [ ] Refunding one of two purchases revokes only that purchase's entitlements.
- [ ] Dispute suspends; won dispute/reversal restores; lost dispute revokes.
- [ ] Duplicate IPN replays (×5) produce one purchase row and one grant.
- [ ] Lost-code recovery requires verified sale (API V2) and voids the old code.
- [ ] No endpoint grants access for pending/unverified purchases; no client-side-only checks.
- [ ] All transitions visible in the audit log; admin can trace any entitlement to its sale.

## 7. Non-negotiables

One-time payments only · no subscriptions in LessonLeaf · no access by email/form alone ·
hashes not plaintext · server-side authorisation for every privileged operation
(the `VITE_ADMIN_EMAILS` visibility hint is never an enforcement mechanism).
