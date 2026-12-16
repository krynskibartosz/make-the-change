'use client'

import { CommerceFlowMobileAction } from '../checkout/_components/commerce-flow-mobile-frame'
import { CommerceFlowContext } from '../checkout/_components/commerce-flow-header'

import { indicativeVisualLabel, isIndicativeHoneyPackshot } from '@/lib/media/product-media-role'

import '@/styles/soutenir-commerce-desktop.css'
import '../checkout/_components/commerce-review-mobile.css'

import { useStripeSandboxCheckout } from '@/lib/lisiaro/stripe-sandbox-client'
import { simulationCopy } from '../checkout/_components/simulation-copy'
import { Plus, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { SupportEmptyState } from '@/components/lisiaro/support-empty-state'
import { useEffect, useRef, useState, useTransition } from 'react'
import {
  addProductToCartAction,
  clearCartAction,
  updateCartLineAction,
} from '@/app/[locale]/(screens)/products/_features/mock-commerce-actions'
import type { SimulationQuote, SimulationQuoteProduct } from '@/lib/lisiaro/simulation-quote'
import {
  getSellerShippingProfile,
  type MockCart,
} from '@/lib/mock/mock-commerce'

type Props = {
  simulationWithoutDetails?: boolean
  initialCart: MockCart
  quote: SimulationQuote
  suggestedProducts: SimulationQuoteProduct[]
  isConnected: boolean
  locale: string
}

const formatEuro = (value: number) =>
  new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR' }).format(value)

export function ProductCartClient({
  initialCart,
  quote,
  suggestedProducts,
  isConnected,
  simulationWithoutDetails = false,
  locale,
}: Props) {
  const copy = simulationCopy(locale)
  const stripe = useStripeSandboxCheckout()
  const router = useRouter()
  const cart = initialCart
  const [cartError, setCartError] = useState('')
  const [confirmClear, setConfirmClear] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [cartStatus, setCartStatus] = useState('')

  const { lines, summary } = quote
  const prevTotalRef = useRef(summary.totalEur)

  useEffect(() => {
    if (prevTotalRef.current !== summary.totalEur) {
      prevTotalRef.current = summary.totalEur
      setCartStatus(
        cart.lines.length === 0
          ? 'Panier vidé'
          : `Panier mis à jour · ${formatEuro(summary.totalEur)} au total`,
      )
    }
  }, [summary.totalEur, cart.lines.length])

  const sellerGroups = summary.sellerGroups.flatMap((group) => {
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
  })
  function updateQuantity(productId: string, quantity: number) {
    setCartError('')
    startTransition(async () => {
      const result = await updateCartLineAction(productId, quantity)
      if (result.ok) router.refresh()
      else setCartError('Cette quantité n’est plus disponible pour la simulation.')
    })
  }

  function emptyCart() {
    startTransition(async () => {
      setConfirmClear(false)
      await clearCartAction()
      router.refresh()
    })
  }

  function addSuggestedProduct(productId: string) {
    setCartError('')
    startTransition(async () => {
      const result = await addProductToCartAction(productId)
      if (result.ok) router.refresh()
      else setCartError('Impossible d’ajouter cet article à la simulation.')
    })
  }

  if (cart.lines.length === 0) {
    return (
      <div data-lz-cart-empty className="flex min-h-[65dvh] items-center justify-center bg-background px-4 py-8">
        <SupportEmptyState kind="cart" locale={locale} />
      </div>
    )
  }

  return (
    <div data-lz-cart-desktop className="px-4 pb-28 pt-5">
      <div data-lz-cart-main>
      <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {cartStatus}
      </div>
      {cartError && <p role="alert" className="mb-3 text-sm text-red-300">{cartError}</p>}
      {!quote.available && <p role="alert" className="mb-3 text-sm text-amber-300">Un article n’est plus disponible dans cette quantité ou les règles ont changé. Vérifie ton panier ou réessaie.</p>}
      <CommerceFlowContext locale={locale} current={1} total={simulationWithoutDetails ? 3 : 4} />
      <div data-lz-cart-heading className="flex items-center justify-between">
        <h1 className="text-2xl font-black text-white">Panier</h1>
        {confirmClear ? (
          <div className="flex items-center gap-3">
            <span className="text-xs text-white/45">Vider le panier ?</span>
            <button type="button" onClick={emptyCart} className="text-xs font-bold text-red-400">
              Oui
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(false)}
              className="text-xs font-bold text-white/45"
            >
              Non
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmClear(true)}
            className="flex items-center gap-1 text-xs font-bold text-white/45"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Vider
          </button>
        )}
      </div>

      <div data-lz-cart-caption className="mt-2 flex items-center justify-between">
        <p className="text-sm font-medium text-white/50">
          {sellerGroups.length} partenaire{sellerGroups.length > 1 ? 's' : ''}{' '}
          {sellerGroups.length > 1
            ? `· ${sellerGroups.length} expéditions séparées`
            : '· 1 expédition partenaire'}
        </p>
        <Link
          href={`/${locale}/products`}
          className="text-xs font-bold text-white/45 hover:text-white/70"
        >
          + Ajouter des articles
        </Link>
      </div>

      <div data-lz-cart-sellers className="mt-6 space-y-7">
        {sellerGroups.map((group) => (
          <section key={group.sellerId} data-lz-cart-seller className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase text-white/40">Vendu et expédié par</p>
                <p className="mt-1 text-sm font-black text-white">{group.sellerName}</p>
              </div>
              <p className="text-right text-[12px] font-medium text-white/45">
                {group.shipping?.deliveryLabel}
              </p>
            </div>
            {group.lines.map(({ product, quantity, lineCents }) => (
              <div
                key={product.id}
                data-lz-cart-line
                className="flex gap-3 rounded-xl border border-white/8 bg-white/[0.03] p-3"
              >
                <Link
                  href={`/${locale}/products/${product.slug}`}
                  className="shrink-0"
                  tabIndex={-1}
                  aria-hidden="true"
                >
                  <img
                    src={product.image_url}
                    alt=""
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/${locale}/products/${product.slug}`}
                    className="line-clamp-2 text-sm font-bold text-white hover:underline"
                  >
                    {product.name_default}
                  </Link>
                  <p className="mt-1 text-sm font-black text-white">
                    {quantity > 1
                      ? `${formatEuro(lineCents / 100)}`
                      : formatEuro(product.price_eur_equivalent)}
                  </p>
                  {isIndicativeHoneyPackshot(product.image_url) && (
                    <small data-lisiaro-indicative-image className="text-xs text-muted-foreground">{indicativeVisualLabel(locale)}</small>
                  )}
                  {quantity > 1 && (
                    <p className="text-[11px] font-medium text-white/40">
                      {quantity} × {formatEuro(product.price_eur_equivalent)}
                    </p>
                  )}
                </div>
                <div data-lz-cart-quantity className="flex h-9 items-center rounded-lg border border-white/10">
                  {quantity === 1 ? (
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, 0)}
                      aria-label={`Supprimer ${product.name_default}`}
                      className="flex h-9 w-8 items-center justify-center text-white/50 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => updateQuantity(product.id, quantity - 1)}
                      aria-label="Diminuer la quantité"
                      className="h-9 w-8 text-white/70"
                    >
                      -
                    </button>
                  )}
                  <span className="w-5 text-center text-sm font-bold text-white">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(product.id, quantity + 1)}
                    aria-label="Augmenter la quantité"
                    className="h-9 w-8 text-white/70"
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
            <div className="flex items-start justify-between gap-3 px-1 text-[12px] font-medium text-white/45">
              <span>Livraison {group.shipping?.carrierLabel}</span>
              <span>{group.shippingEur === 0 ? 'Offerte' : formatEuro(group.shippingEur)}</span>
            </div>
            {group.amountUntilFreeShippingEur > 0 && (
              <p className="px-1 text-[12px] font-medium text-white/45">
                Encore {formatEuro(group.amountUntilFreeShippingEur)} chez {group.sellerName} pour
                la livraison offerte.
              </p>
            )}
          </section>
        ))}
      </div>

      {suggestedProducts.length > 0 && (
        <section data-lz-cart-suggestions className="mt-8">
          <h2 className="text-lg font-black text-white">Compléter ta commande</h2>
          <div className="mt-4 space-y-3">
            {suggestedProducts.map((product) => (
              <div
                key={product.id}
                className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/[0.03] p-3"
              >
                <img
                  src={product.image_url}
                  alt=""
                  className="h-14 w-14 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-bold uppercase text-white/40">
                    {product.producer.name_default}
                  </p>
                  <p className="mt-1 line-clamp-1 text-sm font-bold text-white">
                    {product.name_default}
                  </p>
                  <p className="mt-1 text-sm font-black text-white">
                    {formatEuro(product.price_eur_equivalent)}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isPending || !quote.available || product.stock_quantity < 1}
                  onClick={() => addSuggestedProduct(product.id)}
                  aria-label={`Ajouter ${product.name_default}`}
                  className="flex shrink-0 items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs font-bold text-white/75 disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  Ajouter
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      </div>

      {/* Récap total */}
      <div data-lz-cart-rail><p data-lz-commerce-desktop-only>Aucun montant ne sera prélevé et aucun article ne sera expédié.</p>
      <div data-lz-commerce-paper className="mt-7 rounded-2xl border border-white/8 bg-white/[0.03] p-4">
        <div className="flex justify-between text-sm text-white/60">
          <span>Sous-total</span>
          <span>{formatEuro(summary.subtotalEur)}</span>
        </div>
        {summary.discountEur > 0 && (
          <div className="mt-3 flex justify-between text-sm font-bold text-lime-300">
            <span>Avantage partenaire</span>
            <span>-{formatEuro(summary.discountEur)}</span>
          </div>
        )}
        {sellerGroups.map((group) => (
          <div
            key={group.sellerId}
            className="mt-3 flex justify-between gap-3 text-sm text-white/60"
          >
            <span>Livraison {group.sellerName}</span>
            <span>{group.shippingEur === 0 ? 'Offerte' : formatEuro(group.shippingEur)}</span>
          </div>
        ))}
        <div className="my-4 h-px bg-white/10" />
        <div className="flex justify-between text-lg font-black text-white">
          <span>Total TTC simulé</span>
          <span>{formatEuro(summary.totalEur)}</span>
        </div>
      </div>

      {simulationWithoutDetails && <p className="mt-3 text-sm text-muted-foreground">{stripe.enabled ? stripe.notice : copy.noDetails}</p>}
      {quote.unappliedCostlierDiscount && <p className="mt-3 text-sm text-muted-foreground">{copy.disadvantage}</p>}
      <CommerceFlowMobileAction>
        <div data-lz-commerce-action-panel className="fixed inset-x-0 bottom-0 border-t border-white/5 bg-[#0B0F15]/80 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-lg">
          <div className="flex items-center gap-3">
            <div data-lz-cart-repeated-total className="shrink-0">
              <p className="text-[11px] font-medium text-white/45">Total TTC simulé</p>
              <p className="text-base font-black text-white">{formatEuro(summary.totalEur)}</p>
            </div>
            <button
              type="button"
              data-lz-commerce-primary
              disabled={!quote.available || isPending}
              onClick={() => router.push(`/${locale}/products/checkout/${simulationWithoutDetails ? "paiement" : "infos"}`)}
              className="flex-1 rounded-2xl bg-lime-300 py-4 text-[15px] font-black text-[#0B0F15] disabled:opacity-50"
            >
              {simulationWithoutDetails ? (isConnected ? copy.next : copy.guest) : "Continuer la simulation"}
            </button>
          </div>
        </div>
      </CommerceFlowMobileAction>
      </div>
    </div>
  )
}
