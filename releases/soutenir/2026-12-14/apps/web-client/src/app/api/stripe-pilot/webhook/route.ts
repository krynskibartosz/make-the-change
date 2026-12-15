import Stripe from 'stripe'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const handled = new Set([
  'checkout.session.completed',
  'checkout.session.async_payment_succeeded',
  'checkout.session.async_payment_failed',
])
const noStore = { 'Cache-Control': 'no-store' }

const respond = (status: number) => new Response(null, { status, headers: noStore })
const matches = (value: unknown, pattern: RegExp): value is string =>
  typeof value === 'string' && pattern.test(value)

async function boundedBody(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) throw new Error('missing body')
  const chunks: Uint8Array[] = []
  let size = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) return Buffer.concat(chunks, size)
    size += value.byteLength
    if (size > 128 * 1024) {
      await reader.cancel()
      throw new Error('body too large')
    }
    chunks.push(value)
  }
}

export async function POST(request: Request) {
  // Preview-only gate, never enables on production (even if env vars are accidentally set).
  if (process.env.VERCEL_ENV !== 'preview' || process.env.LISIARO_PAYMENT_PILOT !== 'sandbox-intake') return respond(404)
  const { LISIARO_PILOT_ORIGIN: allowedOrigin, LISIARO_PILOT_SUPABASE_URL: dbUrl,
    LISIARO_PILOT_SUPABASE_SECRET: dbKey, LISIARO_PILOT_STRIPE_TEST_KEY: stripeKey,
    LISIARO_PILOT_STRIPE_WEBHOOK_SECRET: secret } = process.env
  if (!matches(stripeKey, /^(?:rkcs|sk|rk)_test_[A-Za-z0-9_]{20,220}$/) || !matches(secret, /^whsec_[A-Za-z0-9]+$/) ||
      !matches(dbKey, /^sb_secret_[A-Za-z0-9_-]+$/) ||
      !matches(dbUrl, /^https:\/\/[a-z0-9]+\.supabase\.co$/) ||
      [process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.LISIARO_SUPABASE_URL, process.env.SUPABASE_URL]
        .some(value => value?.replace(/\/+$/, '') === dbUrl) ||
      !allowedOrigin || new URL(request.url).origin !== allowedOrigin) return respond(404)
  const signature = request.headers.get('stripe-signature')
  if (!signature) return respond(400)
  const stripe = new Stripe(stripeKey)
  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(await boundedBody(request), signature, secret, 300)
  } catch {
    return respond(400)
  }
  // Non-Connect, non-organization endpoint dedicated to the isolated Stripe sandbox.
  if (event.livemode !== false || event.account || event.context) return respond(400)
  if (!handled.has(event.type)) return respond(204)
  const session = event.data.object as Stripe.Checkout.Session
  if (session?.metadata?.lisiaro_intake !== 'sandbox-order-v1') return respond(204)
  const order = session.metadata.lisiaro_order_id
  if (session.object !== 'checkout.session' || session.livemode !== false || session.mode !== 'payment' ||
      session.client_reference_id !== order ||
      !matches(event.id, /^evt_[A-Za-z0-9]+$/) ||
      !matches(session.id, /^cs_test_[A-Za-z0-9]+$/) ||
      !matches(session.payment_intent, /^pi_[A-Za-z0-9]+$/) ||
      !matches(order, /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i) ||
      session.amount_total == null || !Number.isSafeInteger(session.amount_total) ||
      session.amount_total < 1 || session.amount_total > 99_999_999 || session.currency !== 'eur') return respond(400)
  if (session.payment_status !== 'paid' && session.payment_status !== 'unpaid') return respond(400)
  if (event.type === 'checkout.session.async_payment_succeeded' && session.payment_status !== 'paid') return respond(400)
  if (event.type === 'checkout.session.async_payment_failed' && session.payment_status !== 'unpaid') return respond(400)
  const state = session.payment_status === 'paid' ? 'paid'
    : event.type === 'checkout.session.async_payment_failed' ? 'failed' : 'pending'
  try {
    const result = await fetch(`${dbUrl}/rest/v1/rpc/lisiaro_pilot_ingest_test`, {
      method: 'POST',
      headers: { apikey: dbKey, 'content-type': 'application/json' },
      redirect: 'error',
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        p_event: event.id, p_order: order, p_session: session.id, p_payment_intent: session.payment_intent,
        p_minor: session.amount_total, p_currency: session.currency, p_state: state,
      }),
    })
    if (!result.ok) return respond(503)
    const outcome: unknown = await result.json()
    return outcome === 'recorded' || outcome === 'duplicate' ? respond(204) : respond(503)
  } catch {
    return respond(503)
  }
}
