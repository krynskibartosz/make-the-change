import 'server-only'
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { validateTestKey } from './stripe-sandbox-contract'

export const stripeSandboxCookie = '__Host-lisiaro-stripe-lab'
const epoch = () => Math.floor(Date.now() / 1000)
const maxLabLife = 7 * 24 * 3600
type LabConfig = { origin: string; projectId: string; stripeKey: string; signingKey: string; accessHash: string; expires: number; confirmTestMode?: true }
const hex = (x: unknown): x is string => typeof x === 'string' && /^[a-f0-9]{64}$/.test(x)

// Bind each protected review to its own Vercel project and public origin.
const canonicalReviews = [
  { projectId: 'prj_2YSk2HbJ6GmLDakfEqFWjZfixCnn', host: 'lisiaro-soutien.vercel.app', staging: /^lisiaro-soutien-[a-z0-9-]+-bartosz14\.vercel\.app$/ },
  { projectId: 'prj_lDWS6HgrfEvZ21Le76XuoPPtlAxQ', host: 'lisiaro.vercel.app', staging: /^lisiaro-soutien-[a-z0-9-]+-krynskirafal8-7579s-projects\.vercel\.app$/ },
] as const

function canonicalStripeReview() {
  return canonicalReviews.find(({ projectId, host }) =>
    process.env.VERCEL_PROJECT_ID === projectId && process.env.VERCEL_PROJECT_PRODUCTION_URL === host)
}

export function isCanonicalStripeReview() {
  return Boolean(canonicalStripeReview())
}

// Netlify exposes SITE_ID and SITE_NAME to Functions. CONTEXT and
// DEPLOY_PRIME_URL are build-time values, so bind to one exact review origin.
function getNetlifyStripeSandboxConfig(requestOrigin?: string): LabConfig | null {
  const { SITE_ID: actualSiteId, SITE_NAME: siteName, LISIARO_STRIPE_NETLIFY_PREVIEW: raw } = process.env
  if (
    !raw || !actualSiteId || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/.test(actualSiteId) ||
    !siteName || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(siteName) ||
    process.env.MTC_LISIARO_PREVIEW !== '1' ||
    process.env.MTC_APP_SURFACE !== 'support' ||
    process.env.NEXT_PUBLIC_MTC_DATA_SOURCE !== 'mock' ||
    process.env.MTC_SUPPORT_AUTH_PILOT === '1' ||
    process.env.MTC_SUPPORT_AUTH_INVITED === '1' ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.LISIARO_PAYMENT_PILOT ||
    process.env.LISIARO_HOSTED_DATA === '1' ||
    process.env.LISIARO_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_URL
  ) return null
  try {
    const { origin, projectId, stripeKey, signingKey, accessHash, expires } = JSON.parse(raw)
    const now = epoch()
    if (typeof origin !== 'string' || !/^https:\/\/deploy-preview-[1-9][0-9]*--[a-z0-9-]+\.netlify\.app$/.test(origin) ||
        !origin.endsWith(`--${siteName}.netlify.app`) ||
        (requestOrigin !== undefined && requestOrigin !== origin) ||
        projectId !== actualSiteId ||
        !validateTestKey(stripeKey) || !/^rk(?:cs)?_test_/.test(stripeKey) ||
        !hex(signingKey) || !hex(accessHash) ||
        !Number.isSafeInteger(expires) || expires <= now || expires > now + 24 * 3600) return null
    return { origin, projectId, stripeKey, signingKey, accessHash, expires }
  } catch {
    return null
  }
}

// CONTEXT is not a Functions runtime variable. This configuration must exist
// only in the Functions scope of Netlify's production context.
const netlifySandboxSite = 'f156cce9-332d-4d47-a6d2-90971c0a53d2'
const netlifySandboxName = 'lisiaro-soutenir-preversion'
const netlifySandboxOrigin = 'https://' + netlifySandboxName + '.netlify.app'

function getNetlifyProductionStripeTest(requestOrigin?: string): LabConfig | null {
  const { SITE_ID, SITE_NAME, URL, LISIARO_STRIPE_NETLIFY_PRODUCTION_TEST: raw } = process.env
  if (
    !raw || SITE_ID !== netlifySandboxSite || SITE_NAME !== netlifySandboxName ||
    URL !== netlifySandboxOrigin ||
    (requestOrigin !== undefined && requestOrigin !== netlifySandboxOrigin) ||
    process.env.MTC_LISIARO_PREVIEW !== '1' ||
    process.env.MTC_APP_SURFACE !== 'support' ||
    process.env.NEXT_PUBLIC_MTC_DATA_SOURCE !== 'mock' ||
    process.env.MTC_SUPPORT_AUTH_PILOT === '1' ||
    process.env.MTC_SUPPORT_AUTH_INVITED === '1' ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.LISIARO_PAYMENT_PILOT ||
    process.env.LISIARO_HOSTED_DATA === '1' ||
    process.env.LISIARO_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.SUPABASE_URL
  ) return null
  try {
    const { origin, projectId, stripeKey, signingKey, accessHash, expires } = JSON.parse(raw)
    const now = epoch()
    if (origin !== netlifySandboxOrigin || projectId !== netlifySandboxSite ||
        !validateTestKey(stripeKey) || !/^rk(?:cs)?_test_/.test(stripeKey) ||
        !hex(signingKey) || !hex(accessHash) ||
        !Number.isSafeInteger(expires) || expires <= now || expires > now + 24 * 3600) return null
    return { origin, projectId, stripeKey, signingKey, accessHash, expires, confirmTestMode: true }
  } catch {
    return null
  }
}

export function getStripeSandboxConfig(requestOrigin?: string): LabConfig | null {
  // Netlify production does not fall back to another provider or key.
  const productionTest = process.env.LISIARO_STRIPE_NETLIFY_PRODUCTION_TEST
  const protectedPreview = process.env.LISIARO_STRIPE_NETLIFY_PREVIEW
  if (process.env.SITE_ID || productionTest || protectedPreview) {
    if (productionTest && protectedPreview) return null
    if (productionTest) return getNetlifyProductionStripeTest(requestOrigin)
    return getNetlifyStripeSandboxConfig(requestOrigin)
  }
  const dedicatedReview = canonicalStripeReview()
  const raw = dedicatedReview ? process.env.LISIARO_STRIPE_CANONICAL_TEST : process.env.LISIARO_STRIPE_SANDBOX
  if (
    !raw ||
    process.env.VERCEL_ENV !== 'production' ||
    process.env.MTC_LISIARO_PREVIEW !== '1' ||
    process.env.MTC_APP_SURFACE !== 'support' ||
    process.env.NEXT_PUBLIC_MTC_DATA_SOURCE !== 'mock' ||
    process.env.MTC_SUPPORT_AUTH_PILOT === '1' ||
    process.env.MTC_SUPPORT_AUTH_INVITED === '1' ||
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) return null
  // The canonical review reads the same public catalogue/availability as the page.
  // The standalone lab remains entirely disconnected from hosted data.
  if (!dedicatedReview && (process.env.LISIARO_HOSTED_DATA === '1' ||
      process.env.LISIARO_SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL ||
      process.env.SUPABASE_URL)) return null
  try {
    const { origin, projectId, stripeKey, signingKey, accessHash, expires } = JSON.parse(raw)
    const now = epoch()
    if (typeof origin !== 'string' ||
        (dedicatedReview ? origin !== 'https://' + dedicatedReview.host : !/^https:\/\/lisiaro-soutien-stripe-[a-z0-9-]+\.vercel\.app$/.test(origin)) ||
        origin !== `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` ||
        typeof projectId !== 'string' || !/^prj_[A-Za-z0-9]+$/.test(projectId) || projectId !== process.env.VERCEL_PROJECT_ID ||
        !validateTestKey(stripeKey) || (dedicatedReview && !/^rk(?:cs)?_test_/.test(stripeKey)) ||
        !hex(signingKey) || !hex(accessHash) ||
        !Number.isSafeInteger(expires) || expires <= now || expires > now + maxLabLife) return null
    if (requestOrigin && requestOrigin !== origin) {
      // Only the deployment's own protected Vercel URL can run pre-promotion checks.
      const stage = process.env.VERCEL_URL
      if (!dedicatedReview || !stage || !dedicatedReview.staging.test(stage) ||
          requestOrigin !== `https://${stage}`) return null
      return { origin: requestOrigin, projectId, stripeKey, signingKey, accessHash, expires }
    }
    return { origin, projectId, stripeKey, signingKey, accessHash, expires }
  } catch {
    return null
  }
}

export function sameStripeSandboxHost(config: LabConfig, request: Request) {
  return new URL(request.url).origin === config.origin
}

export function labMac(config: LabConfig, context: string, value: string) {
  return createHmac('sha256', Buffer.from(config.signingKey, 'hex')).update(context + '\0' + value).digest('hex')
}

function sameHex(left: unknown, right: unknown) {
  return hex(left) && hex(right) && timingSafeEqual(Buffer.from(left, 'hex'), Buffer.from(right, 'hex'))
}

export function canEnterSandbox(config: LabConfig, code: unknown) {
  return typeof code === 'string' && /^[\w-]{36}$/.test(code) &&
    sameHex(createHash('sha256').update(code).digest('hex'), config.accessHash)
}

export function grantStripeSandboxViewer(config: LabConfig) {
  const identity = randomBytes(24).toString('base64url')
  const expiry = Math.min(config.expires, epoch() + 8 * 3600)
  const payload = `${identity}.${expiry}`
  return {
    value: `${payload}.${labMac(config, 'access', payload)}`,
    expires: new Date(expiry * 1000),
  }
}

export function getStripeSandboxViewer(config: LabConfig, token: string | undefined) {
  if (!token || token.length > 115) return null
  const [identity, expiry, signature, extra] = token.split('.')
  if (extra !== undefined || !identity || !/^[\w-]{32}$/.test(identity) || !expiry || !/^\d{10}$/.test(expiry) ||
      Number(expiry) > config.expires || Number(expiry) <= epoch() ||
      !sameHex(signature, labMac(config, 'access', `${identity}.${expiry}`))) return null
  return identity
}

export async function readSandboxBody(request: Request, limit: number) {
  const length = request.headers.get('content-length')
  if (!request.body || (length !== null && (!/^\d+$/.test(length) || Number(length) > limit))) return null
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let current = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) return new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks, current))
      current += value.byteLength
      if (current > limit) { await reader.cancel(); return null }
      chunks.push(value)
    }
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}

export const sandboxHeaders = {
  'Cache-Control': 'private, no-store, max-age=0',
  'Referrer-Policy': 'no-referrer',
  'X-Robots-Tag': 'noindex, nofollow',
}

export function stripeSandboxHtml(body: string, status = 200, lang = 'fr', referrerPolicy: 'no-referrer' | 'same-origin' = 'no-referrer') {
  return new Response(`<!doctype html><html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lisiaro · Stripe test</title><style>body{margin:0;background:#14241d;color:#f5f2e7;font:17px/1.5 system-ui,sans-serif}main{max-width:38rem;margin:10vh auto;padding:1.75rem}h1{font:2.5rem/1.1 Georgia,serif}small{color:#c7e5a5}label,input{display:block}input{width:min(100%,24rem);box-sizing:border-box;font:inherit;padding:.75rem;margin:.5rem 0 1.25rem}a,button{display:inline-block;background:#d6eca9;color:#14241d;border:0;border-radius:.5rem;padding:.7rem 1rem;font:600 1rem system-ui;cursor:pointer}</style></head><body><main><small>LISIARO · STRIPE TEST</small>${body}</main></body></html>`, {
    status,
    headers: {
      ...sandboxHeaders,
      'Referrer-Policy': referrerPolicy,
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
    },
  })
}
