import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { getStripeSandboxConfig } from '@/lib/lisiaro/stripe-sandbox-security'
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
    back: 'Revenir à Soutenir',
  },
  en: {
    title: 'Stripe checkout review',
    label: 'Lisiaro · review space',
    text: 'Enable Stripe test checkout in this browser, then use the usual button on a project page. You will not be charged and no real order will be created.',
    note: 'Have the sandbox access code ready. Only use Stripe test card details, never a real payment card or personal data.',
    open: 'Enable Stripe test on this site',
    back: 'Back to Soutenir',
  },
  nl: {
    title: 'Stripe-betaling testen',
    label: 'Lisiaro · testomgeving',
    text: 'Activeer Stripe-testbetalingen in deze browser en gebruik daarna de gewone knop op een projectpagina. Er wordt niets afgeschreven en er wordt geen echte bestelling aangemaakt.',
    note: 'Houd de toegangscode bij de hand. Gebruik alleen een Stripe-testkaart, nooit een echte betaalkaart of persoonsgegevens.',
    open: 'Activeer Stripe-testbetalingen op deze site',
    back: 'Terug naar Soutenir',
  },
} as const

const forLocale = (locale: string) => copy[locale === 'en' || locale === 'nl' ? locale : 'fr']

export async function generateMetadata(): Promise<Metadata> {
  const { title } = forLocale(await getLocale())
  return { title, robots: { index: false, follow: false } }
}

export default async function StripeReviewPage() {
  if (
    process.env.LISIARO_STRIPE_REVIEW_ENTRY !== '1' ||
    process.env.MTC_APP_SURFACE !== 'support' ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL !== 'lisiaro-soutien.vercel.app' ||
    !getStripeSandboxConfig()
  ) notFound()
  const activeLocale = await getLocale()
  const locale = activeLocale === 'en' || activeLocale === 'nl' ? activeLocale : 'fr'
  const t = forLocale(locale)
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
