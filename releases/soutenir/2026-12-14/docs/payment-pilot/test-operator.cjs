const assert = require('node:assert/strict')
const Module = require('node:module')
const path = require('node:path')

async function main() {
  const id = 'b1b8edbe-3521-4ad7-89dc-c9ab7bf52b71'
  const token = 'A_'.repeat(22)
  const origin = 'https://sandbox.example'
  const env = {
    VERCEL_ENV: 'preview', LISIARO_PAYMENT_PILOT: 'sandbox-intake',
    LISIARO_PILOT_ORIGIN: origin, LISIARO_PILOT_OPERATOR_TOKEN: token,
    LISIARO_PILOT_SUPABASE_URL: 'https://fixture.supabase.co',
    LISIARO_PILOT_SUPABASE_SECRET: 'sb_secret_fixture_only',
    LISIARO_PILOT_STRIPE_TEST_KEY: 'rkcs_test_FixtureOnly0123456789',
  }
  const attempt = { minor: 1350, currency: 'eur', session: null, state: 'pending', expires: Math.floor(Date.now()/1000) + 3600 }
  let session = {
    livemode: false, id: 'cs_test_Fixture', mode: 'payment', client_reference_id: id, amount_total: 1350, currency: 'eur',
    metadata: { lisiaro_intake: 'sandbox-order-v1', lisiaro_order_id: id },
    url: 'https://checkout.stripe.com/g/pay/cs_test_Fixture#private', status: 'open', payment_status: 'unpaid',
  }
  let creates = 0, retrieves = 0, effects = 0, bindUnavailable = true
  const sdk = Module._load
  Module._load = function (name, ...args) {
    if (name !== 'stripe') return sdk.call(this, name, ...args)
    return class {
      checkout = { sessions: {
        create: async (params, options) => {
          assert.equal(options.idempotencyKey, 'lisiaro-sandbox-order-v1:' + id)
          assert.equal(params.line_items[0].price_data.unit_amount, 1350)
          assert.equal(params.expires_at, attempt.expires)
          creates++
          return session
        },
        retrieve: async ref => { assert.equal(ref, session.id); retrieves++; return session },
      } }
    }
  }
  global.fetch = async (input, config) => {
    const data = JSON.parse(config.body)
    assert.equal(data.p_order, id)
    if (input.endsWith('prepare_test')) return Response.json(attempt)
    if (input.endsWith('bind_test')) {
      assert.equal(data.p_session, session.id)
      if (bindUnavailable) return new Response(null, {status: 503})
      attempt.session = session.id
      return Response.json('bound')
    }
    assert.ok(input.endsWith('reconcile_test'))
    assert.equal(data.p_payment_intent, 'pi_Fixture')
    effects++
    return Response.json('paid')
  }
  const load = route => require(path.join(process.argv[2], route, 'route.js'))
  const init = load('init').POST
  const reconcile = load('reconcile').POST
  const req = (auth = token, url = origin) => new Request(url, {
    method: 'POST', headers: { authorization: 'Bearer ' + auth, 'x-lisiaro-order': id },
  })
  assert.equal((await init(req())).status, 404)
  Object.assign(process.env, env)
  for (const key of ['NEXT_PUBLIC_SUPABASE_URL', 'LISIARO_SUPABASE_URL', 'SUPABASE_URL']) {
    process.env[key] = env.LISIARO_PILOT_SUPABASE_URL + '/'
    assert.equal((await reconcile(req())).status, 404)
    delete process.env[key]
  }
  assert.equal((await init(req('wrong'))).status, 404)
  assert.equal((await init(req(token, 'https://wrong.example'))).status, 404)
  assert.equal((await reconcile(req())).status, 409)
  assert.equal((await init(req())).status, 404)
  process.env.LISIARO_PILOT_OPEN_TEST_CHECKOUT = '1'
  assert.equal((await init(req())).status, 503) // Stripe created session, but no URL without binding
  bindUnavailable = false
  assert.equal((await init(req())).status, 200) // same order/idempotency key retried
  assert.equal((await init(req())).status, 200) // resumes bound session, no new create
  assert.equal(creates, 2)
  assert.equal(retrieves, 1)
  assert.equal((await (await reconcile(req())).json()).stripe, 'unpaid')
  assert.equal(effects, 0)
  process.env.LISIARO_PILOT_OPEN_TEST_CHECKOUT = '0'
  assert.equal((await init(req())).status, 404)
  session = { ...session, payment_status: 'paid', status: 'complete', payment_intent: 'pi_Fixture' }
  assert.equal((await (await reconcile(req())).json()).state, 'paid')
  assert.equal(effects, 1)
  session.amount_total = 100
  assert.equal((await reconcile(req())).status, 503)
  assert.equal(effects, 1)
  process.env.VERCEL_ENV = 'production'
  assert.equal((await init(req())).status, 404)
  assert.equal((await reconcile(req())).status, 404)
  assert.equal(load('return').GET(req()).status, 404)
  console.log('PASS operator: private guard, sandbox recovery, reuses bound session, verified reconcile, no pending fulfillment, prod disabled')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
