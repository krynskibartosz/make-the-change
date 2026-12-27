import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { getStripeSandboxConfig, isCanonicalStripeReview } from '@/lib/lisiaro/stripe-sandbox-security'
import { stripeTestPaymentHrefForSoutenir } from './payment-link'
import './review.css'

const access = '/api/stripe-sandbox/access'

export const dynamic = 'force-dynamic'

const copy = {
  fr: {
    title: 'Revue du paiement Stripe',
    label: 'Lisiaro · espace de revue',
    text: 'Active Stripe en mode test pour ce navigateur, puis utilise le bouton habituel sur une fiche projet. Aucun montant ne sera débité et aucune commande réelle ne sera créée.',
    note: 'Utilise le même code d’accès que pour le laboratoire. Utilise uniquement une carte de test Stripe, jamais ta carte bancaire ni tes données personnelles.',
    open: 'Activer Stripe test sur ce site',
    fixedTitle: 'Essayer Stripe en mode test',
    fixedText: 'Une démo séparée de 40 €. Aucun débit, aucun ajout au panier et aucune commande.',
    fixedNote: 'Sur Stripe, utilise uniquement une carte de test et des informations fictives. Ne saisis aucune donnée personnelle.',
    fixedOpen: 'Ouvrir Stripe TEST · 40 €',
    back: 'Revenir à Soutenir',
  },
  en: {
    title: 'Stripe checkout review',
    label: 'Lisiaro · review space',
    text: 'Enable Stripe test checkout in this browser, then use the usual button on a project page. You will not be charged and no real order will be created.',
    note: 'Have the sandbox access code ready. Only use Stripe test card details, never a real payment card or personal data.',
    open: 'Enable Stripe test on this site',
    fixedTitle: 'Try Stripe in test mode',
    fixedText: 'A separate €40 demo. No charge, no cart changes and no order.',
    fixedNote: 'On Stripe, use only a test card and made-up details. Do not enter personal information.',
    fixedOpen: 'Open Stripe TEST · €40',
    back: 'Back to Soutenir',
  },
  nl: {
    title: 'Stripe-betaling testen',
    label: 'Lisiaro · testomgeving',
    text: 'Activeer Stripe-testbetalingen in deze browser en gebruik daarna de gewone knop op een projectpagina. Er wordt niets afgeschreven en er wordt geen echte bestelling aangemaakt.',
    note: 'Houd de toegangscode bij de hand. Gebruik alleen een Stripe-testkaart, nooit een echte betaalkaart of persoonsgegevens.',
    open: 'Activeer Stripe-testbetalingen op deze site',
    fixedTitle: 'Probeer Stripe in testmodus',
    fixedText: 'Een aparte demo van € 40. Geen afschrijving, geen wijziging aan je winkelmandje en geen bestelling.',
    fixedNote: 'Gebruik bij Stripe alleen een testkaart en fictieve gegevens. Vul geen persoonsgegevens in.',
    fixedOpen: 'Open Stripe TEST · € 40',
    back: 'Terug naar Soutenir',
  },
} as const

const forLocale = (locale: string) => copy[locale === 'en' || locale === 'nl' ? locale : 'fr']

function legacyReviewEnabled() {
  return process.env.LISIARO_STRIPE_REVIEW_ENTRY === '1' &&
    process.env.MTC_APP_SURFACE === 'support' && isCanonicalStripeReview() && Boolean(getStripeSandboxConfig())
}

export async function generateMetadata(): Promise<Metadata> {
  const t = forLocale(await getLocale())
  return { title: stripeTestPaymentHrefForSoutenir(process.env) && !legacyReviewEnabled() ? t.fixedTitle : t.title, robots: { index: false, follow: false } }
}

export default async function StripeReviewPage() {
  const fixedHref = stripeTestPaymentHrefForSoutenir(process.env)
  const legacyEnabled = legacyReviewEnabled()
  if (!fixedHref && !legacyEnabled) notFound()
  const activeLocale = await getLocale()
  const locale = activeLocale === 'en' || activeLocale === 'nl' ? activeLocale : 'fr'
  const t = forLocale(locale)
  if (fixedHref && !legacyEnabled) return <section className="lz-stripe-review" aria-labelledby="stripe-review-title">
    <p className="lz-stripe-review-label">{t.label}</p>
    <h1 id="stripe-review-title">{t.fixedTitle}</h1>
    <p>{t.fixedText}</p>
    <p className="lz-stripe-review-note">{t.fixedNote}</p>
    <div className="lz-stripe-review-actions">
      <a href={fixedHref} rel="noreferrer">{t.fixedOpen}</a>
      <Link href="/">{t.back}</Link>
    </div>
  </section>
  return <section className="lz-stripe-review" aria-labelledby="stripe-review-title">
    <p className="lz-stripe-review-label">{t.label}</p>
    <h1 id="stripe-review-title">{t.title}</h1>
    <p>{t.text}</p>
    <p className="lz-stripe-review-note">{t.note}</p>
    <div className="lz-stripe-review-actions">
      <a href={`${access}?locale=${locale}`}>{t.open}</a>
      <Link href="/">{t.back}</Link>
    </div>
  </section>
}
