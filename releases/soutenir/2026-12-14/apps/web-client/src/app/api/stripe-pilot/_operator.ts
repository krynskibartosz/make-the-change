import { timingSafeEqual } from 'node:crypto'
import Stripe from 'stripe'

const gate = /^[A-Za-z0-9_-]{43,128}$/
export const orderId = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
export const sessionId = /^cs_test_[A-Za-z0-9]+$/
export const intentId = /^pi_[A-Za-z0-9]+$/
export const headers = { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex' }
export const reply = (status: number, body?: object) =>
  body ? Response.json(body, { status, headers }) : new Response(null, { status, headers })

export function config(request: Request) {
  const { VERCEL_ENV, LISIARO_PAYMENT_PILOT, LISIARO_PILOT_ORIGIN: origin,
    LISIARO_PILOT_SUPABASE_URL: dbUrl, LISIARO_PILOT_SUPABASE_SECRET: dbKey,
    LISIARO_PILOT_STRIPE_TEST_KEY: stripeKey, LISIARO_PILOT_OPERATOR_TOKEN: token } = process.env
  if (VERCEL_ENV !== 'preview' || LISIARO_PAYMENT_PILOT !== 'sandbox-intake' ||
      !origin || new URL(request.url).origin !== origin ||
      !dbUrl || !/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(dbUrl) ||
      [process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.LISIARO_SUPABASE_URL, process.env.SUPABASE_URL]
        .some(value => value?.replace(/\/+$/, '') === dbUrl) ||
      !dbKey || !/^sb_secret_[A-Za-z0-9_-]+$/.test(dbKey) ||
      !stripeKey || !/^(?:rkcs|sk|rk)_test_[A-Za-z0-9_]{20,220}$/.test(stripeKey) || !token || !gate.test(token)) return null
  return { origin, dbUrl, dbKey, stripeKey, token }
}

type Config = NonNullable<ReturnType<typeof config>>
export function authorized(request: Request, token: string) {
  const header = request.headers.get('authorization')
  if (!header?.startsWith('Bearer ')) return false
  const received = header.slice(7)
  return gate.test(received) && received.length === token.length &&
    timingSafeEqual(Buffer.from(received), Buffer.from(token))
}

export type Attempt = { session: string | null; minor: number; currency: 'eur'; state: 'pending' | 'paid' | 'failed'; expires: number }
export async function rpc<T>(setup: Config, name: string, data: object): Promise<T> {
  const result = await fetch(`${setup.dbUrl}/rest/v1/rpc/${name}`, {
    method: 'POST', headers: { apikey: setup.dbKey, 'content-type': 'application/json' },
    redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(8000), body: JSON.stringify(data),
  })
  if (!result.ok) throw new Error('RPC failed')
  return await result.json() as T
}

export function readOrder(request: Request) {
  // Fixed payload-free interface: the order id is the operator retry key, never a price/Stripe id.
  const value = request.headers.get('x-lisiaro-order')
  return value && orderId.test(value) ? value : null
}

export function stripeClient(setup: Config) {
  return new Stripe(setup.stripeKey, { timeout: 8000, maxNetworkRetries: 1 })
}
export function matchesOrder(session: Stripe.Checkout.Session, id: string, attempt: Attempt) {
  return session.livemode === false && sessionId.test(session.id) && session.mode === 'payment' &&
    (!attempt.session || attempt.session === session.id) && session.client_reference_id === id &&
    session.metadata?.lisiaro_intake === 'sandbox-order-v1' && session.metadata.lisiaro_order_id === id &&
    session.amount_total === attempt.minor && session.currency === attempt.currency
}
