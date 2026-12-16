'use client'

import { CommerceFlowMobileAction } from '../_components/commerce-flow-mobile-frame'
import { CommerceFlowContext } from '../_components/commerce-flow-header'

import { useStripeSandboxCheckout } from '@/lib/lisiaro/stripe-sandbox-client'
import { PendingMark } from '@/components/lisiaro/loading-states'
import '@/styles/soutenir-commerce-desktop.css'
import '../_components/commerce-review-mobile.css'

import { FlaskConical, Truck } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useMemo, useState, useTransition } from 'react'
import { completeCheckoutAction } from '@/app/[locale]/(screens)/products/checkout/_features/checkout-actions'
import type { getCurrentSimulationQuote } from '@/lib/lisiaro/simulation-quote-server'
import { getSellerShippingProfile } from '@/lib/mock/mock-commerce'
import type { MockCheckoutCustomer } from '@/lib/mock/mock-checkout-session'
import { getCountryLabel } from '@/lib/checkout-countries'
import { simulationCopy } from '../_components/simulation-copy'

const reviewLabels = {
  fr: { moneyLocale: 'fr-BE', subtotal: 'Sous-total', shipping: 'Livraison', free: 'Offerte', discount: 'Avantage partenaire', estimate: 'Frais et délais indicatifs.' },
  en: { moneyLocale: 'en-BE', subtotal: 'Subtotal', shipping: 'Shipping', free: 'Free', discount: 'Partner benefit', estimate: 'Estimated shipping costs and delivery times.' },
  nl: { moneyLocale: 'nl-BE', subtotal: 'Subtotaal', shipping: 'Verzending', free: 'Gratis', discount: 'Partnervoordeel', estimate: 'Geschatte verzendkosten en levertijden.' },
} as const

type Props = {
  simulationWithoutDetails: boolean
  quote: Awaited<ReturnType<typeof getCurrentSimulationQuote>>
  customer: MockCheckoutCustomer
  isConnected: boolean
  locale: string
}

export function PaiementClient({ quote, customer, isConnected, locale, simulationWithoutDetails }: Props) {
  const copy = simulationCopy(locale)
  const review = reviewLabels[locale === 'en' || locale === 'nl' ? locale : 'fr']
  const euros = useMemo(() => new Intl.NumberFormat(review.moneyLocale, { style: 'currency', currency: 'EUR' }), [review.moneyLocale])
  const formatEuro = (value: number) => euros.format(value)
  const router = useRouter()
  const stripe = useStripeSandboxCheckout()
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  const { lines, summary } = quote

  const sellerGroups = useMemo(
    () =>
      summary.sellerGroups.flatMap((group) => {
        const sellerLines = lines.filter((line) => line.product.producer_id === group.sellerId)
        const firstLine = sellerLines[0]
        if (!firstLine) return []
        return [
          {
            ...group,
            lines: sellerLines,
            shipping: getSellerShippingProfile(group.sellerId),
            sellerName: firstLine.product.producer.name_default,
          },
        ]
      }),
    [summary.sellerGroups, lines],
  )

  function handleSimulate() {
    setError(null)
    if (stripe.enabled) {
      void stripe.open({ kind: 'cart', amountCents: Math.round(summary.totalEur * 100), fingerprint: quote.fingerprint })
      return
    }
    startTransition(async () => {
      const result = await completeCheckoutAction(locale, quote.fingerprint)
      // Only reached on error — success triggers a server-side redirect.
      if (result.error === 'empty_cart') {
        setError('Ton panier est vide.')
      } else if (result.error === 'quote_changed' || result.error === 'unavailable') {
        setError('Le prix ou la disponibilité a changé. Vérifie le récapitulatif avant de réessayer.')
        router.refresh()
      } else {
        setError("Informations de livraison manquantes. Retourne à l'étape précédente.")
      }
    })
  }

  return (
    <div data-lz-checkout="review" data-lz-review-compact={simulationWithoutDetails ? "" : undefined} className="px-4 pb-36 pt-5 lg:mx-auto lg:grid lg:max-w-[67rem] lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-x-8 lg:px-8 lg:pb-16 lg:pt-8">
      <div data-lz-checkout-heading className="contents lg:col-span-2 lg:block">
      <CommerceFlowContext locale={locale} current={simulationWithoutDetails ? 2 : 3} total={simulationWithoutDetails ? 3 : 4} />

      <h1 className="mt-1 text-2xl font-black text-white lg:text-4xl">{simulationWithoutDetails ? copy.review : "Simulation de commande"}</h1>
      <p className="mt-1 text-sm font-medium text-white/50">
        {!stripe.enabled && <>{isConnected ? copy.memberMode : copy.guestMode} · </>}{copy.country}
      </p>
      <p data-lz-commerce-disclosure className="mt-4 rounded-xl border border-lime-300/30 bg-lime-300/10 px-4 py-3 text-sm text-white">
        {stripe.enabled ? stripe.notice : <>{copy.noCharge} {simulationWithoutDetails && copy.noDetails}</>}
      </p>

      </div>
      <div data-lz-checkout-review className="contents lg:block">
      {/* Récapitulatif commandes */}
      <div data-lz-review-items className="mt-6 rounded-xl border border-white/8 bg-white/[0.03] p-4">
        <h2 className="text-[11px] font-bold uppercase text-white/45">{copy.items}</h2>
        <div className="mt-4 space-y-5">
          {sellerGroups.map((group) => (
            <section key={group.sellerId}>
              <h3 className="text-sm font-black text-white">{group.sellerName}</h3>
              <p className="mt-1 text-[12px] font-medium text-white/45">
                {group.shipping?.deliveryLabel && <>{review.shipping} · {group.shipping.deliveryLabel}</>}
              </p>
              <div className="mt-3 space-y-2">
                {group.lines.map(({ product, quantity, lineCents }) => (
                  <div
                    key={product.id}
                    data-lz-review-line
                    className="flex items-start justify-between gap-3 text-sm"
                  >
                    {product.image_url && <img src={product.image_url} alt="" className="h-10 w-10 shrink-0 rounded object-contain" />}
                    <p className="min-w-0 flex-1 self-center font-semibold text-white/75">
                      {quantity} × {product.name_default}
                    </p>
                    <p className="shrink-0 font-black text-white">
                      {formatEuro(lineCents / 100)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      {!simulationWithoutDetails && <div className="mt-4 rounded-xl border border-white/8 bg-white/[0.03] p-4">
        <div className="flex items-center justify-between">
          <p className="text-[11px] font-bold uppercase text-white/45">Adresse utilisée pour la simulation</p>
          <button
            type="button"
            onClick={() => router.push(`/${locale}/products/checkout/infos`)}
            className="text-[11px] font-bold text-white/45 hover:text-white/70"
          >
            Modifier
          </button>
        </div>
        <p className="mt-2 text-sm font-bold text-white">{customer.name}</p>
        <p className="mt-1 text-[12px] font-medium text-white/55">
          {customer.street}, {customer.postalCode} {customer.city}, {getCountryLabel(customer.country)}
        </p>
        <p className="mt-1 text-[12px] font-medium text-white/40">{customer.email}</p>
      </div>}

      {/* Récap livraison */}
      <div data-lz-review-shipping className="mt-4 rounded-xl border border-white/8 p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-white">
          <Truck className="h-4 w-4 text-lime-300" aria-hidden="true" />
          {sellerGroups.length > 1
            ? `${sellerGroups.length} expéditions séparées`
            : 'Expédition partenaire'}
        </div>
        <div className="mt-3 space-y-2">
          {sellerGroups.map((group) => (
            <p key={group.sellerId} className="text-[12px] font-medium text-white/55">
              {group.sellerName} · {group.shipping?.deliveryLabel}
            </p>
          ))}
        </div>
      </div>

      </div>
      <div data-lz-checkout-rail className="contents lg:block lg:self-start">
      {/* Total */}
      <div data-lz-review-costs className="mt-4 rounded-2xl border border-white/8 bg-white/[0.03] p-4">
        <div className="flex justify-between text-sm text-white/60">
          <span>{review.subtotal}</span>
          <span>{formatEuro(summary.subtotalEur)}</span>
        </div>
        {summary.discountEur > 0 && (
          <div className="mt-3 flex justify-between text-sm font-bold text-lime-300">
            <span>{review.discount}</span>
            <span>-{formatEuro(summary.discountEur)}</span>
          </div>
        )}
        {sellerGroups.map((group) => (
          <div key={group.sellerId} className="mt-3 flex justify-between gap-3 text-sm text-white/60">
            <span>{review.shipping} · {group.sellerName}</span>
            <span>{group.shippingEur === 0 ? review.free : formatEuro(group.shippingEur)}</span>
          </div>
        ))}
        <div data-lz-review-totals-divider className="my-4 h-px bg-white/10" />
        <div data-lz-review-inline-total className="flex justify-between gap-3 text-lg font-black text-white">
          <span>{copy.total}</span>
          <span>{formatEuro(summary.totalEur)}</span>
        </div>
      </div>

      {quote.unappliedCostlierDiscount && <p className="mt-3 text-sm text-muted-foreground">{copy.disadvantage}</p>}

      {/* CGV et rétractation */}
      <div data-lz-review-estimate className="mt-4 rounded-xl border border-white/8 bg-white/[0.03] p-4">
        <p className="text-[12px] font-medium leading-relaxed text-white/55">
          {review.estimate}
        </p>
        <p className="mt-2 text-[12px] font-bold text-white/50">
          Aucune commande réelle ne sera transmise aux partenaires.
        </p>
      </div>

      <CommerceFlowMobileAction>
        <div data-lz-review-actions className="fixed inset-x-0 bottom-0 border-t border-white/5 bg-[#0B0F15]/80 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-lg lg:static lg:mt-4 lg:border-0 lg:!bg-transparent lg:p-0 lg:backdrop-blur-none">
          {!quote.available && <p role="status" className="mb-3 text-center text-sm text-amber-300">Simulation indisponible. Reviens au panier pour vérifier les articles.</p>}
          {(error || stripe.error) && (
            <p role="alert" aria-live="polite" className="mb-3 text-center text-sm font-medium text-red-400">
              {stripe.error || error}
            </p>
          )}
          {simulationWithoutDetails && <p data-lz-review-mobile-total className="mb-2 flex justify-between gap-3 text-sm font-bold text-foreground lg:hidden"><span>{copy.total}</span><span>{formatEuro(summary.totalEur)}</span></p>}
          <button
            type="button"
            data-lz-commerce-primary
            disabled={isPending || stripe.pending || !quote.available}
            onClick={handleSimulate}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-lime-300 py-4 text-[15px] font-black text-[#0B0F15] disabled:opacity-70"
          >
            {(isPending || stripe.pending) ? (
              <PendingMark />
            ) : (
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
            )}
            {isPending || stripe.pending ? copy.pending : stripe.enabled ? stripe.label : copy.simulate}
          </button>
        </div>
      </CommerceFlowMobileAction>
      </div>
    </div>
  )
}
