import 'server-only'
import Stripe from 'stripe'
import { support } from '@make-the-change/core'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import { getCurrentSimulationQuote } from './simulation-quote-server'
import { getPublicProjectBySlug } from '@/app/[locale]/(screens)/projects/[slug]/project-detail-data'
import { isContributionType, isSupportType } from '@/app/[locale]/(screens)/projects/[slug]/_utils/project-type-guards'
import { verifySupportWindow } from '@/app/[locale]/(screens)/projects/_actions/verify-support-window'
import { isSandboxLocale, isSlug, isStripeHostedCheckout, isValidCents, parseSandboxChoice, type SandboxLocale } from './stripe-sandbox-contract'
import { getStripeSandboxConfig, labMac } from './stripe-sandbox-security'

type ValidChoice = NonNullable<ReturnType<typeof parseSandboxChoice>>
type Config = NonNullable<ReturnType<typeof getStripeSandboxConfig>>

type VerifiedQuote = { amountCents: number; slug: string | null; label: string }
export async function resolveSandboxQuote(choice: ValidChoice): Promise<VerifiedQuote | null> {
  if (choice.kind === 'cart') {
    const viewer = await getMockViewerSession()
    const quote = await getCurrentSimulationQuote(viewer?.viewerId ?? null)
    const amountCents = Math.round(quote.summary.totalEur * 100)
    if (!quote.available || !quote.lines.length || quote.fingerprint !== choice.fingerprint ||
        amountCents !== choice.amountCents || !isValidCents(amountCents)) return null
    return {
      amountCents, slug: null,
      label: choice.locale === 'en' ? 'Lisiaro test cart' : choice.locale === 'nl' ? 'Lisiaro-testwinkelwagen' : 'Panier test Lisiaro',
    }
  }

  const project = await getPublicProjectBySlug(choice.slug)
  if (!project || project.slug !== choice.slug || project.is_mock !== true || project.status !== 'active' ||
      project.support_closed_at || await verifySupportWindow(project.slug) !== 'open') return null

  if (choice.kind === 'producer') {
    if (!isSupportType(project.type)) return null
    if (choice.selectionId) {
      const tier = project.support_reward_tiers?.find(t => t.id === choice.selectionId)
      if (!tier || Math.round(tier.amount * 100) !== choice.amountCents) return null
    } else {
      const { min_amount, max_amount } = support.getSupportRules(project.type)
      if (!Number.isInteger(choice.amountCents / 100) ||
          choice.amountCents < min_amount * 100 || choice.amountCents > max_amount * 100) return null
    }
  } else if (!isContributionType(project.type)) {
    return null
  }
  return {
    amountCents: choice.amountCents,
    slug: project.slug,
    label: (project.name_i18n?.[choice.locale] || project.name_default).slice(0, 100),
  }
}

function provider(config: Config) {
  return new Stripe(config.stripeKey, { apiVersion: '2026-01-28.clover', timeout: 6500, maxNetworkRetries: 1 })
}

function allowedSessionId(id: string) {
  return /^cs_test_[a-zA-Z0-9]{10,160}$/.test(id)
}

export function sandboxBackPath(locale: SandboxLocale, slug: string | null) {
  return slug ? `/${locale}/projects/${slug}` : `/${locale}/products/cart`
}

function matchingLabSession(session: Stripe.Checkout.Session, viewer: string, config: Config) {
  const values = session.metadata
  if (session.livemode !== false || !allowedSessionId(session.id) ||
      session.mode !== 'payment' || session.currency !== 'eur' ||
      !isValidCents(session.amount_total) || !values || values.lab !== 'lisiaro-soutenir-v1' ||
      values.viewer !== labMac(config, 'viewer', viewer) ||
      values.amount !== String(session.amount_total) ||
      !isSandboxLocale(values.locale)) return null
  const quote = { locale: values.locale, amountCents: session.amount_total }
  if (values.kind === 'cart' && values.slug === 'cart') return { ...quote, slug: null }
  if ((values.kind === 'producer' || values.kind === 'reef') && isSlug(values.slug)) return { ...quote, slug: values.slug }
  return null
}

export async function startStripeSandboxSession(choice: ValidChoice, quote: VerifiedQuote, viewer: string, config: Config) {
  const resultPage = `${config.origin}/api/stripe-sandbox/result`
  const cancel = `${resultPage}?cancel=1&locale=${choice.locale}${quote.slug ? '&project=' + quote.slug : ''}`
  const stripe = provider(config)
  // For the Netlify route verify the account's queried mode before creating
  // any Checkout Session. A denied read or any non-test response fails closed.
  if (config.confirmTestMode && (await stripe.balance.retrieve()).livemode !== false) {
    throw new Error('Stripe sandbox mode not verified')
  }
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    locale: choice.locale,
    adaptive_pricing: { enabled: false },
    payment_method_types: ['card'],
    customer_email: 'lisiaro-review@example.com',
    expires_at: Math.floor(choice.created / 1000) + 60 * 60,
    line_items: [{
      price_data: { currency: 'eur', product_data: { name: quote.label, description: 'Simulation Lisiaro · Stripe test' }, unit_amount: quote.amountCents },
      quantity: 1,
    }],
    success_url: `${resultPage}?session_id={CHECKOUT_SESSION_ID}&locale=${choice.locale}`,
    cancel_url: cancel,
    metadata: {
      lab: 'lisiaro-soutenir-v1', kind: choice.kind, locale: choice.locale, slug: quote.slug ?? 'cart',
      viewer: labMac(config, 'viewer', viewer), amount: String(quote.amountCents),
    },
  }, { idempotencyKey: labMac(config, 'attempt', viewer + ':' + choice.attempt) })
  if (!matchingLabSession(session, viewer, config) || session.amount_total !== quote.amountCents ||
      session.status !== 'open' || !isStripeHostedCheckout(session.url)) {
    throw new Error('Stripe sandbox session not available')
  }
  return session.url
}

export async function readStripeSandboxResult(id: string, viewer: string, config: Config) {
  if (!allowedSessionId(id)) return null
  try {
    const session = await provider(config).checkout.sessions.retrieve(id)
    const verified = matchingLabSession(session, viewer, config)
    if (!verified || session.id !== id) return null
    return { ...verified, paid: session.status === 'complete' && session.payment_status === 'paid' }
  } catch {
    return null
  }
}
