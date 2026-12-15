import { authorized, config, matchesOrder, readOrder, reply, rpc, stripeClient, type Attempt } from '../_operator'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const setup = config(request)
  if (!setup || !authorized(request, setup.token)) return reply(404)
  if (process.env.LISIARO_PILOT_OPEN_TEST_CHECKOUT !== '1') return reply(404)
  const id = readOrder(request)
  if (!id) return reply(400)
  try {
    const attempt = await rpc<Attempt>(setup, 'lisiaro_pilot_prepare_test', { p_order: id, p_create: true })
    if (!attempt || attempt.minor !== 1350 || attempt.currency !== 'eur') return reply(503)
    const stripe = stripeClient(setup)
    const now = Math.floor(Date.now() / 1000)
    if (!attempt.session && attempt.expires - now < 31 * 60) return reply(409, { state: 'creation-window-closed' })
    const session = attempt.session ? await stripe.checkout.sessions.retrieve(attempt.session)
      : await stripe.checkout.sessions.create({
        mode: 'payment', client_reference_id: id, adaptive_pricing: { enabled: false },
        metadata: { lisiaro_intake: 'sandbox-order-v1', lisiaro_order_id: id },
        line_items: [{ quantity: 1, price_data: { currency: 'eur', unit_amount: attempt.minor,
          product_data: { name: 'Lisiaro — article fictif (test)' } } }],
        expires_at: attempt.expires,
        success_url: `${setup.origin}/api/stripe-pilot/return`,
        cancel_url: `${setup.origin}/api/stripe-pilot/return`,
      }, { idempotencyKey: `lisiaro-sandbox-order-v1:${id}` })
    if (!matchesOrder(session, id, attempt)) return reply(503)
    if (await rpc(setup, 'lisiaro_pilot_bind_test', { p_order: id, p_session: session.id }) !== 'bound') return reply(503)
    if (session.status !== 'open' || !session.url) return reply(409, { state: 'checkout-not-open' })
    const url = new URL(session.url)
    if (url.origin !== 'https://checkout.stripe.com' || !/^\/(?:c|g)\/pay\/cs_test_[A-Za-z0-9]+$/.test(url.pathname)
        || url.pathname.split('/').pop() !== session.id) return reply(503)
    return reply(200, { checkoutUrl: session.url })
  } catch {
    return reply(503)
  }
}
