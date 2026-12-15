# Stripe pilot intake: review-only, sandbox-only

Increment for issue #6 / PR #7. **Production remains a demo.** The new endpoints fail closed on production and unless an operator explicitly configures a dedicated Vercel Preview. No migrations are installed by a build. Nothing in this increment deploys, installs, or opens a checkout.

## Contract

- `POST /api/stripe-pilot/init` takes the operator's private Bearer token and an `X-Lisiaro-Order` UUIDv4. No payload, price, URL or Stripe ID accepted from the browser. The SQL inserts a fixture attempt at 13.50 € before creating a single-item Checkout test session. Its amount is unrelated to real inventory or shipping. Session creation uses the same server-calculated idempotency key and expiry for every retry. The URL is disclosed only after DB binding succeeds. Further calls reuse the bound Checkout. A short allowed creation interval prevents retrying after Stripe may have expired its idempotency record. After that interval a stranded unbound attempt requires review, not a second payment attempt.
- `POST /api/stripe-pilot/webhook` accepts a raw Stripe signature from the dedicated sandbox, non-Connect snapshot endpoint. Inside one DB transaction, matches Checkout Session ID, expected total and currency and binds the first valid PaymentIntent if not yet bound. No payment is trusted while a Session is unbound (Stripe can retry). An intent can first appear after Checkout completes. Receipts deduplicate by Stripe event ID, and the paid state and manual review marker cannot be duplicated or degraded.
- `POST /api/stripe-pilot/reconcile` authenticates the same operator and accepts only its own order UUID. Reads the previously bound Checkout Session **from Stripe**, verifies metadata, amount, paid/completed state and PaymentIntent, then uses a transactional service-role-only RPC. Repeated reconciliation and eventual webhook result in the same one review marker. This is a one-order manual repair, not a scheduler or automatic capture. A missing unbound session after the creation window must be manually investigated.
- The Stripe browser return is static, says nothing was confirmed on that page, and supplies no state or customer ID. Private tables forbid public reads; RPCs are service-role only. Refunds, real ordering, shipments, customer contact, stock, owner access and Stripe Live are out of scope. Review marker does not fulfill an order.
- Both Stripe keys and signing secrets must come from the dedicated test account; snapshot endpoints, no Connect and no Stripe Organization. Keep using a restricted test key where supported. The Supabase project must be disposable, separate from both public data and member data. Code rejects the configured public Supabase URL; the operator must verify the isolated project's identity separately. Vercel preview bypass/customer return must be designed and explicitly approved for that private lab before any rollout.

## Verification and optional hosted acceptance

Local test runner assumes Node 20+ and the project’s Stripe/TypeScript dev dependencies, plus `@electric-sql/pglite` installed in a disposable copy. It checks SQL on PostgreSQL WASM, Stripe signatures using the SDK, and uses an intercepted HTTP transport for the operator and Supabase routes. It is not proof of deployed SQL/RPC credentials or actual Stripe webhook delivery.

```sh
node docs/payment-pilot/run-tests.cjs
```

With a confirmed new **disposable Supabase project** and isolated Stripe sandbox only: apply the review-only SQL there as DB owner, set server-only Preview variables `LISIARO_PAYMENT_PILOT=sandbox-intake`, exact `LISIARO_PILOT_ORIGIN`, dedicated `LISIARO_PILOT_SUPABASE_URL`, `LISIARO_PILOT_SUPABASE_SECRET`, `LISIARO_PILOT_STRIPE_TEST_KEY`, `LISIARO_PILOT_STRIPE_WEBHOOK_SECRET`, a generated URL-safe 43+ character `LISIARO_PILOT_OPERATOR_TOKEN`, and separately opt in to session creation with `LISIARO_PILOT_OPEN_TEST_CHECKOUT=1`. Never use the active Virdel or Lisiaro database or production credentials. Review Vercel Preview access policy before configuring an endpoint.

Perform the following test-only hosted checks:

1. Disabled production routes return 404, and public demo behavior is unchanged.
2. Same operator UUID retried creates/resumes one test Checkout, for exactly 13.50 EUR. Try creating concurrently and with forced DB binding failure. The URL must not be returned before the binding is durable.
3. Pay with Stripe's documented synthetic card, then close the browser before returning. Stripe delivers the signed notification, exactly one attempt is paid and one review marker exists. Redeliver and replay authenticated reconciliation: counts do not increase; anonymous roles cannot query them.
4. For a second synthetic order deliberately withhold the webhook and run authenticated reconciliation: it must recover only a genuinely paid Checkout. Restore webhook and redeliver; marker still unique. Exercise a separate decline/aborted checkout; not paid and no review marker.
5. Turn off `LISIARO_PILOT_OPEN_TEST_CHECKOUT` and verify no new checkouts are accepted, while webhook and reconciliation remain available for sessions already opened. Collect redacted evidence only; never save URLs with IDs/fragments or secrets to shared logs.

## Snapshot Soutenir

Exécuter la recette hors réseau depuis `releases/soutenir/2026-12-14` avec Stripe, TypeScript et `@electric-sql/pglite` disponibles. Le SQL est un artefact de recette, pas une migration automatique. Le pilote reste séparé de `/api/stripe-sandbox`, interdit en production et fermé par défaut en préversion. Le port refuse aussi une URL Supabase identique à celles du catalogue ou de l’application.
