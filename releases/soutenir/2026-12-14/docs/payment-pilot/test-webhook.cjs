const assert = require('node:assert/strict')
const Stripe = require('stripe')

async function main() {
  const { POST } = require(process.argv[2])
  const config = {
    VERCEL_ENV: 'preview', LISIARO_PAYMENT_PILOT: 'sandbox-intake',
    LISIARO_PILOT_ORIGIN: 'https://sandbox.example',
    LISIARO_PILOT_SUPABASE_URL: 'https://fixture.supabase.co',
    LISIARO_PILOT_SUPABASE_SECRET: 'sb_secret_fixture_only',
    LISIARO_PILOT_STRIPE_TEST_KEY: 'rkcs_test_FixtureOnly0123456789',
    LISIARO_PILOT_STRIPE_WEBHOOK_SECRET: 'whsec_FixtureOnly',
  }
  const stripe = new Stripe(config.LISIARO_PILOT_STRIPE_TEST_KEY)
  let calls = 0, lastPayload, upstreamError = false
  global.fetch = async (input, init) => {
    assert.equal(String(input), config.LISIARO_PILOT_SUPABASE_URL + '/rest/v1/rpc/lisiaro_pilot_ingest_test')
    calls++
    lastPayload = JSON.parse(init.body)
    return upstreamError ? new Response('{"message":"simulated"}', { status: 500 })
      : Response.json('recorded')
  }
  const session = {
    object: 'checkout.session', id: 'cs_test_Fixture', livemode: false, mode: 'payment',
    client_reference_id: '78e5158d-4c65-487b-b980-18b0417e39d5', payment_intent: 'pi_Fixture', currency: 'eur', payment_status: 'paid', amount_total: 1350,
    metadata: { lisiaro_intake: 'sandbox-order-v1', lisiaro_order_id: '78e5158d-4c65-487b-b980-18b0417e39d5' },
  }
  const event = { type: 'checkout.session.completed', id: 'evt_Fixture', livemode: false, data: { object: session } }
  const signature = (payload, timestamp) => stripe.webhooks.generateTestHeaderString({
    payload, secret: config.LISIARO_PILOT_STRIPE_WEBHOOK_SECRET, timestamp,
  })
  const post = (body = event, options = {}) => {
    const payload = JSON.stringify(body)
    return POST(new Request(options.url || config.LISIARO_PILOT_ORIGIN, {
      method: 'POST', body: payload, headers: { 'stripe-signature': options.signature ?? signature(payload, options.timestamp) },
    })).then(response => response.status)
  }
  assert.equal(await post(), 404)
  Object.assign(process.env, config)
  for (const key of ['NEXT_PUBLIC_SUPABASE_URL', 'LISIARO_SUPABASE_URL', 'SUPABASE_URL']) {
    process.env[key] = config.LISIARO_PILOT_SUPABASE_URL + '/'
    assert.equal(await post(), 404)
    delete process.env[key]
  }
  process.env.VERCEL_ENV = 'production'
  assert.equal(await post(), 404)
  process.env.VERCEL_ENV = 'preview'
  assert.equal(await post(event, { url: 'https://other.example' }), 404)
  assert.equal(await post(event, { signature: 'invalid' }), 400)
  assert.equal(await post(event, { timestamp: Math.floor(Date.now() / 1000) - 301 }), 400)
  assert.equal(await post({ ...event, livemode: true }), 400)
  assert.equal(await post({ ...event, account: 'acct_Unrelated' }), 400)
  assert.equal(await post({ ...event, data: { object: { ...session, currency: 'usd' } } }), 400)
  assert.equal(await post({ ...event, type: 'checkout.session.async_payment_failed' }), 400)
  assert.equal(await post({ ...event, type: 'payment_intent.succeeded' }), 204)
  assert.equal(await post({ ...event, data: { object: { ...session, metadata: {} } } }), 204)
  assert.equal(calls, 0)
  assert.equal(await post(), 204)
  assert.equal(lastPayload.p_state, 'paid')
  assert.equal(lastPayload.p_minor, 1350)
  assert.equal(await post({ ...event, data: { object: { ...session, payment_status: 'unpaid' } } }), 204)
  assert.equal(lastPayload.p_state, 'pending')
  upstreamError = true
  assert.equal(await post(), 503)
  assert.equal(calls, 3)
  console.log('PASS webhook: preview guard, origin, signature, expiry, live/Connect isolation, qualification, RPC contract and retry')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
