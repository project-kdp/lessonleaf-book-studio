# LessonLeaf — WarriorPlus Integration Specification

_Final PO specification, 27 December 2026. Companion to `COMMERCIAL_LICENSING.md`
(entitlement model, states, acceptance criteria) and `BYOK_SECURITY_AND_USAGE.md`.
LessonLeaf never processes payments or subscriptions itself — WarriorPlus is the
merchant of record; LessonLeaf only verifies sales and issues licences._

## 1. Components (all server-side)

| Component | Implementation | Exposure |
|---|---|---|
| **Key Generation URL** | Edge Function `warriorplus-keygen` | Public HTTPS, called by WarriorPlus at sale completion |
| **Notification URL / IPN** | Edge Function `warriorplus-ipn` | Public HTTPS, WarriorPlus server-to-server POSTs |
| **Sale verification** | WarriorPlus **API V2** calls with server-side credentials | Edge Functions only (secret keys in function secrets) |
| **Records** | `purchases`, `activation_codes`, `user_entitlements`, `product_items`, audit log (see licensing doc §3.1) | Database; writes via RPCs only |

⚠️ **Protocol fidelity rule:** use WarriorPlus's actual documented Key Generation
request/response format and IPN parameter names. Confirm them against the current
WarriorPlus documentation during implementation; do not invent a custom protocol.
During bring-up, handlers log sanitised raw payloads (secret values redacted) so the
live formats can be verified against test sales.

## 2. Product mapping

`product_items` maps **actual WarriorPlus item numbers** (created in the WarriorPlus
dashboard at catalogue setup) to internal codes: `EDUBOOK_V1`, `ACTIVITY_V1`,
`PUBLISHER_V1`, `ALL_ACCESS_V1`. Item numbers are entered only once they exist in
WarriorPlus — never invented or guessed in code. Unmapped item numbers are rejected
and alerted (fail-closed), never defaulted to a product.

## 3. Endpoint behaviour

### 3.1 Key Generation (`warriorplus-keygen`)

Purpose: for each completed purchase, generate a unique activation code and return it
in WarriorPlus's documented response format so WarriorPlus can deliver it to the buyer.

1. Validate the request per WarriorPlus's documented mechanism (shared secret / signed parameters — confirmed at implementation).
2. Resolve `sale_id` → purchase (create if absent, status `pending` until IPN/API confirms).
3. Resolve item → `product_key` via `product_items`; unknown item → error response + alert, no code.
4. **Idempotent code issuance:** if an active `issued` code already exists for this sale, void it and issue a fresh one (hash-only storage means the previous plaintext cannot be re-read — see licensing doc §3.4); if a code for this sale is already `redeemed`, never issue another (the entitlement already exists on an account).
5. Insert code row (`code_hash`, prefix, product snapshot, status `issued`) in the same transaction as the purchase upsert.
6. Respond with the plaintext code **once**, in WarriorPlus's documented format.

### 3.2 IPN / Notification URL (`warriorplus-ipn`)

Purpose: system of record for purchase lifecycle events after checkout.

1. **Verify** the notification using WarriorPlus's documented security mechanism (IPN secret key, constant-time comparison). Invalid → reject, log, alert. HTTPS only.
2. Parse `sale_id`, event type and item; **idempotency key** = (`sale_id`, event). If already processed → `200 OK` no-op.
3. Upsert the purchase row and apply the event transition (§4) inside one database transaction (RPC).
4. Respond `200` promptly; WarriorPlus retries on failure, and retries are safe by design.

### 3.3 API V2 verification (where independent verification is needed)

Server-side calls (credentials only in Edge Function secrets) are used for operations
that must not trust a single notification alone:

- **Lost-code recovery** approval (§3.1.4 of licensing doc),
- **Dispute/refund review** lookups before manual admin action,
- **Periodic reconciliation** spot-checks between `purchases` and WarriorPlus records.

No access is ever granted for `pending` or unverified purchases: KeyGen may *issue* a
code, but redemption (§3.3 of licensing doc) requires purchase status `completed`.

## 4. Event handling

| Event | Purchase transition | Code/entitlement effect |
|---|---|---|
| Sale completed | `pending → completed` | Code remains redeemable; on redemption, grant entitlement(s) for the mapped product (bundle → all three) |
| Refund | `completed → refunded` | Revoke entitlements **sourced to this purchase only**; mark any unredeemed code `revoked` |
| Dispute / chargeback | `completed → disputed` | **Suspend** this purchase's entitlements + flag for review; codes locked while disputed |
| Refund reversal (dispute won / refund reversed) | `disputed|refunded → completed` | **Restore** suspended/revoked entitlements of this purchase; unredeemed code (if not voided by a final refund) becomes redeemable again |

Invariants:

- Duplicate IPNs never create duplicate entitlements (unique constraints + event idempotency).
- A refund/removal never touches entitlements granted by other purchases — revocation is always scoped by `source_purchase_id`.
- One-time products only: no rebill/recurring events are expected; unknown event types are logged and acknowledged without side effects.

## 5. Security requirements

- IPN secret-key validation (constant-time) and any documented signing, over HTTPS only.
- WarriorPlus API credentials and IPN secrets live **only** in Edge Function secrets — never in the browser, repo, logs or URLs.
- Fail closed: unknown items, bad signatures, unverifiable sales → no code, no grant, alert raised.
- Raw IPN payloads stored sanitised (secrets/tokens redacted) for audit and debugging.
- Rate limiting on redemption (§3.4 licensing); generic error messages to callers (no oracle for valid codes/sales).

## 6. Failure handling

| Failure | Behaviour |
|---|---|
| WarriorPlus retries IPN (primary + duplicates) | Safe: event-level idempotency returns `200` with no state change |
| KeyGen called twice for one sale | Single active code at a time (void + reissue pre-redemption); never two live codes for one sale |
| IPN arrives before KeyGen | Purchase created from IPN; later KeyGen attaches to the same `sale_id` row |
| IPN arrives after redemption with `refunded` | Entitlement revoked (scoped), user sees licence-removed notice; audit recorded |
| Edge Function/DB outage during IPN | Non-200 → WarriorPlus retries; no partial state (single-transaction RPC) |
| Signature verification mismatch during rollout | Requests rejected + alerted; sales are reconcilable via API V2 afterwards (no silent loss) |
| Unknown WarriorPlus item number | Rejected + alerted; operator completes `product_items` mapping, then WarriorPlus can resend |

## 7. Testing & release evidence

1. WarriorPlus test-mode sales for all four SKUs (3 products + bundle).
2. KeyGen: code returned in documented format; hash-only storage verified in DB; duplicate KeyGen → single live code.
3. IPN replay ×5 for one sale → exactly one purchase row, one grant path, `200`s throughout.
4. Full lifecycle per SKU: register with purchase email → verify → redeem → unlock → refund → lock → (reversal) → unlock.
5. Cross-purchase isolation: buy two products, refund one, confirm the other stays unlocked.
6. Negative tests: forged IPN (bad secret) rejected; wrong-email redemption rejected + rate-limited; pending purchase cannot redeem.
7. Evidence (test sale IDs, DB row excerpts, logs) attached to the PR before approval, per PO process.

## 8. Acceptance criteria

- [ ] KeyGen endpoint conforms to WarriorPlus's documented format (verified against live test sales, not assumed).
- [ ] Every completed sale yields exactly one live activation code bound to sale + product; hashes only at rest.
- [ ] IPN processes sale/refund/dispute/reversal per §4; duplicates are harmless.
- [ ] Redemption requires completed purchase + verified matching email + unused code (licensing doc §3.3).
- [ ] API V2 verification gates code recovery and manual admin entitlement changes.
- [ ] `product_items` contains only real WarriorPlus item numbers; unmapped items fail closed with alerts.
- [ ] No secrets in browser/repo/logs; HTTPS everywhere; audit trail covers every transition.
- [ ] Test evidence from §7 attached to the implementation PR.

## 9. Explicitly out of scope

Payment processing or subscriptions inside LessonLeaf · storing card data · granting
access from email address or form submission alone · inventing item numbers, response
formats or protocol parameters.
