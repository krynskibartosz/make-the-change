# Stripe pilot intake: review-only, sandbox-only

Increment for issue #6, not an executable checkout and not a migration. Production and public simulation are unchanged. The new route defaults to HTTP 404 and requires Vercel Preview and deliberate private configuration. Do not copy test fixtures or deploy this review increment as part of public demo work.

## Contract

- A later private writer creates a durable order, then records an immutable attempt (order ID, Checkout Session test ID, PaymentIntent ID, amount in EUR minor units), before any delivery is considered trustworthy. Current scaffold requires one attempt per order and Stripe session/intent already bound; unknown qualifying notifications return retryable failure. With real Checkout, the intent might not exist at session creation: design the trusted binding and reconciliation job before configuring an endpoint. Never bind a browser-provided intent.
- Only a dedicated Stripe sandbox, non-Connect and non-organization snapshot endpoint, signed raw bytes, matching mode, marker, and three explicitly supported Checkout events. Stripe endpoint signing secret isolated to that sandbox. The Supabase project must be disposable, separate from both public data and member data. Code rejects the configured public Supabase URL and only allows a standard hosted HTTPS Supabase origin; operations must verify the isolated project’s identity before any future setup.
- One database transaction locks the attempt, compares IDs/total/currency, records one receipt per Stripe event ID and enqueues one **manual review marker**, not an email, fulfillment or ledger credit. Pending cannot overwrite failed/paid; failed cannot overwrite paid. Public roles cannot read the private tables or call the RPC. The RPC surface is restricted to the sandbox server role; keep its secret server-only.
- No checkout creation, stock reservation, real orders, customer PII, email, shipment, refund processing, or reconciliation worker here. Those and missing-event repair are separate requirements. No provider/sandbox settings changed. Before real enablement, require separate merchant decision, operator alerting, practical concurrency and unapplied feature-gate tests, with no production key accepted by this endpoint.

## Local verification, no provider accounts

Run the SQL suite in disposable PGlite (actual PostgreSQL WASM engine) and the request suite with Stripe SDK signatures and intercepted HTTP to the expected RPC URL. They do not prove hosted Supabase/PostgREST, Stripe webhook delivery, concurrency under separate DB connections, or whole app build.

For reproducibility, in a disposable copy add scratch-only packages: `npm install --no-audit --no-fund @electric-sql/pglite stripe@20.3.0 typescript @types/node`. Then run:
```sh
node docs/payment-pilot/test-postgres.cjs
./node_modules/.bin/tsc --ignoreConfig --strict --skipLibCheck --esModuleInterop --module nodenext --lib es2022,dom --types node --outDir compiled apps/web-client/src/app/api/stripe-pilot/webhook/route.ts
node docs/payment-pilot/test-webhook.cjs "$PWD/compiled/route.js"
```
