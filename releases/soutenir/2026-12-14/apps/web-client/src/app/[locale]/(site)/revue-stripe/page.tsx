import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import './review.css'

const access = 'https://lisiaro-soutien-stripe-lab-1214.vercel.app/api/stripe-sandbox/access'
const closeAt = Date.parse('2026-12-17T14:44:28Z')

export const dynamic = 'force-dynamic'

const copy = {
  fr: {
    title: 'Revue du paiement Stripe',
    label: 'Lisiaro · espace de revue',
    text: 'Essaie le paiement Stripe dans le laboratoire séparé. Aucun montant ne sera débité et aucune commande réelle ne sera créée.',
    note: 'Prépare le code d’accès du laboratoire. Utilise uniquement une carte de test Stripe, jamais ta carte bancaire ni tes données personnelles.',
    open: 'Ouvrir le laboratoire Stripe (nouvel onglet)',
    back: 'Revenir à Soutenir',
  },
  en: {
    title: 'Stripe checkout review',
    label: 'Lisiaro · review space',
    text: 'Try Stripe Checkout in the separate sandbox. You will not be charged and no real order will be created.',
    note: 'Have the sandbox access code ready. Only use Stripe test card details, never a real payment card or personal data.',
    open: 'Open the Stripe sandbox (new tab)',
    back: 'Back to Soutenir',
  },
  nl: {
    title: 'Stripe-betaling testen',
    label: 'Lisiaro · testomgeving',
    text: 'Probeer Stripe Checkout in de aparte testomgeving. Er wordt niets afgeschreven en er wordt geen echte bestelling aangemaakt.',
    note: 'Houd de toegangscode bij de hand. Gebruik alleen een Stripe-testkaart, nooit een echte betaalkaart of persoonsgegevens.',
    open: 'Open de Stripe-testomgeving (nieuw tabblad)',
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
    Date.now() >= closeAt
  ) notFound()
  const t = forLocale(await getLocale())
  return <section className="lz-stripe-review" aria-labelledby="stripe-review-title">
    <p className="lz-stripe-review-label">{t.label}</p>
    <h1 id="stripe-review-title">{t.title}</h1>
    <p>{t.text}</p>
    <p className="lz-stripe-review-note">{t.note}</p>
    <div className="lz-stripe-review-actions">
      <a href={access} target="_blank" rel="noopener noreferrer">{t.open} <span aria-hidden="true">↗</span></a>
      <Link href="/">{t.back}</Link>
    </div>
  </section>
}
