import { authorized, config, intentId, matchesOrder, readOrder, reply, rpc, stripeClient, type Attempt } from '../_operator'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function POST(request: Request) {
  const setup = config(request)
  if (!setup || !authorized(request, setup.token)) return reply(404)
  const id = readOrder(request)
  if (!id) return reply(400)
  try {
    const attempt = await rpc<Attempt | null>(setup, 'lisiaro_pilot_prepare_test', { p_order: id, p_create: false })
    if (!attempt) return reply(404)
    if (!attempt.session) return reply(409, { state: 'session-not-bound' })
    const session = await stripeClient(setup).checkout.sessions.retrieve(attempt.session)
    if (!matchesOrder(session, id, attempt)) return reply(503)
    if (session.payment_status !== 'paid' || session.status !== 'complete') {
      return reply(200, { state: attempt.state, stripe: session.status === 'expired' ? 'expired' : 'unpaid' })
    }
    if (typeof session.payment_intent !== 'string' || !intentId.test(session.payment_intent)) return reply(503)
    if (await rpc(setup, 'lisiaro_pilot_reconcile_test', {
      p_order: id, p_session: session.id, p_payment_intent: session.payment_intent,
      p_minor: attempt.minor, p_currency: attempt.currency,
    }) !== 'paid') return reply(503)
    return reply(200, { state: 'paid' })
  } catch {
    return reply(503)
  }
}
