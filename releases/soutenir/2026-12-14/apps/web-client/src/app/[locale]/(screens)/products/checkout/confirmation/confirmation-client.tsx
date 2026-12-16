'use client'

import { CommerceFlowMobileAction } from '../_components/commerce-flow-mobile-frame'
import { CommerceFlowContext } from '../_components/commerce-flow-header'

import '@/styles/soutenir-commerce-desktop.css'

import { Check } from 'lucide-react'
import Link from 'next/link'
import { simulationCopy } from '../_components/simulation-copy'
import { useEffect } from 'react'
import { clearCheckoutSessionAction } from '@/app/[locale]/(screens)/products/checkout/_features/checkout-actions'
import type { MockCheckoutCompletedOrder } from '@/lib/mock/mock-checkout-session'

type Props = {
  simulationWithoutDetails: boolean
  completedOrder: MockCheckoutCompletedOrder
  isConnected: boolean
  locale: string
}

const formatEuro = (value: number) =>
  new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR' }).format(value)

export function ConfirmationClient({ completedOrder, isConnected, locale, simulationWithoutDetails }: Props) {
  const copy = simulationCopy(locale)
  const { orderId, totalEur, partnerOrders } = completedOrder

  useEffect(() => {
    if (!simulationWithoutDetails) void clearCheckoutSessionAction()
  }, [simulationWithoutDetails])

  return (
    <div data-lz-checkout="done" className="flex min-h-[100dvh] flex-col items-center px-5 pb-8 pt-16 text-center">
      <CommerceFlowContext locale={locale} />
      <div data-lz-checkout-success className="flex h-20 w-20 items-center justify-center rounded-full bg-lime-300">
        <Check className="h-10 w-10 text-[#0B0F15]" aria-hidden="true" />
      </div>

      <h1 className="mt-6 text-3xl font-black text-white">{copy.done}</h1>
      <p className="mt-3 text-sm font-medium leading-relaxed text-white/55">
        Référence de simulation : <span className="font-mono text-white/80">{orderId}</span>
      </p>

      <p data-lz-commerce-disclosure className="mt-3 text-sm font-medium leading-relaxed text-white/80">
        Aucun montant n’a été prélevé et aucun article ne sera expédié.
      </p>

      <div data-lz-commerce-paper className="mt-8 w-full rounded-2xl border border-white/10 bg-white/[0.04] p-5">
        <p className="text-[11px] font-bold uppercase text-white/45">Total simulé</p>
        <p className="mt-2 text-3xl font-black text-white">{formatEuro(totalEur)}</p>
      </div>

      <div data-lz-checkout-partners className="mt-4 w-full text-left">
        <p className="text-[11px] font-bold uppercase text-white/45">Récapitulatif par partenaire</p>
        <p className="mt-2 text-sm font-medium text-white/55">
          {partnerOrders.length} partenaire{partnerOrders.length > 1 ? 's' : ''} dans cette simulation
        </p>
        <div className="mt-3 space-y-2">
          {partnerOrders.map((order) => (
            <div
              key={order.orderId}
              className="rounded-xl border border-white/8 bg-white/[0.03] px-4 py-3"
            >
              <p className="text-sm font-bold text-white">{order.sellerName}</p>
              <p className="mt-1 text-[12px] font-medium text-white/50">
                Référence {order.orderId}
                {order.deliveryLabel ? ` · délai indicatif : ${order.deliveryLabel}` : ''}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div data-lz-checkout-close className="mt-auto flex w-full flex-col gap-3 pt-8">
        {!isConnected && !simulationWithoutDetails && (
          <>
            <p className="text-sm font-medium leading-relaxed text-white/55">
              Crée un espace ou connecte-toi pour explorer d’autres fonctionnalités.
            </p>
            <Link
              href={`/${locale}/register?returnTo=${encodeURIComponent('/profile/contributions')}`}
              className="block rounded-2xl bg-lime-300 py-4 text-center text-[15px] font-black text-[#0B0F15]"
            >
              Créer mon espace
            </Link>
            <Link
              href={`/${locale}/login?returnTo=${encodeURIComponent('/profile/contributions')}`}
              className="block rounded-2xl border border-white/10 py-4 text-center text-sm font-bold text-white/70"
            >
              J'ai déjà un espace
            </Link>
          </>
        )}
        <CommerceFlowMobileAction>
          <Link
            href={`/${locale}/products`} data-lz-commerce-return
            className={simulationWithoutDetails ? "block rounded-2xl bg-primary py-4 text-center text-sm font-bold text-primary-foreground" : "block rounded-2xl border border-white/10 py-4 text-center text-sm font-bold text-white/70"}
          >
            {copy.shop}
          </Link>
        </CommerceFlowMobileAction>
        {simulationWithoutDetails && !isConnected && (
          <section aria-label={copy.account} className="mt-2 rounded-xl border border-border p-4 text-left">
            <h2 className="text-sm font-bold text-foreground">{copy.account}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{copy.accountDetails} {copy.unrecorded}</p>
            <Link href={`/${locale}/login?trial=1`} className="mt-2 inline-flex min-h-11 items-center text-sm font-bold text-primary underline">{copy.demo}</Link>
          </section>
        )}
      </div>
    </div>
  )
}
