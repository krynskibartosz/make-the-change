'use client'

import { openPresentationCheckout } from '@/lib/lisiaro/presentation-client'
import '@/styles/soutenir-commerce-desktop.css'

import { ChevronRight, ShoppingBag, Truck } from 'lucide-react'
import { useLocale } from 'next-intl'
import { useMemo, useState, useTransition } from 'react'
import { Link, useRouter } from '@/i18n/navigation'
import { OrganizationLogo } from '@/components/lisiaro/organization-logo'
import { getSellerShippingProfile } from '@/lib/mock/mock-commerce'
import { getLocalizedContent } from '@/lib/utils'
import { addProductToCartAction } from '../_features/mock-commerce-actions'
import { ProductGallery } from './_components/product-gallery'
import { ProductInformationSections } from './_components/product-information-sections'
import { ProductRelated } from './_components/product-related'
import { ProductReviews } from './_components/product-reviews'
import type { ProductWithRelations } from './product-detail-data'
import { getProductPhotoTone } from './product-photo-tone'
import './product-atmosphere.css'
import './product-desktop.css'

export type ProductFormat = {
  id: string
  label: string
  euros: number
  stock: number
  imageUrl: string
  imageCredit?: string
  contextImageUrl?: string
}

const formatEuro = (value: number) =>
  new Intl.NumberFormat('fr-BE', { style: 'currency', currency: 'EUR' }).format(value)


export function ProductQuickView({
  product,
  relatedProducts = [],
}: {
  product: ProductWithRelations
  relatedProducts?: ProductWithRelations[]
}) {
  const locale = useLocale()
  const router = useRouter()
  const t = locale === 'en'
    ? { price:'Simulation price', tryCart:'Try the basket', noCharge:'No payment or shipment.', vendor:'Featured partner', terms:'Shipping & returns', vendorTerms:'Check terms with the partner.', official:'View the partner’s listing', intro:'The product', collection:'In the box', varies:'Examples listed by Ilanga. The selection may vary depending on availability.', confirmation:'Exact box format and availability to confirm.', busy:'Adding to the simulation…', unavailable:'Unavailable in the simulation' }
    : locale === 'nl'
      ? { price:'Simulatieprijs', tryCart:'Probeer het winkelmandje', noCharge:'Geen betaling of verzending.', vendor:'Partner', terms:'Levering en retour', vendorTerms:'Bekijk de voorwaarden bij de partner.', official:'Bekijk het product bij de partner', intro:'Het product', collection:'In de doos', varies:'Voorbeelden van Ilanga. De samenstelling kan variëren volgens de voorraad.', confirmation:'Formaat en beschikbaarheid te bevestigen.', busy:'Toevoegen aan de simulatie…', unavailable:'Niet beschikbaar in de simulatie' }
      : { price:'Prix de simulation', tryCart:'Essayer le panier', noCharge:'Aucun paiement ni expédition.', vendor:'Produit proposé par', terms:'Livraison et retours', vendorTerms:'Consultez les conditions du partenaire pour un achat réel.', official:'Voir la fiche chez le partenaire', intro:'Le produit', collection:'Dans le coffret', varies:'Exemples présentés par Ilanga. La sélection peut varier selon le stock.', confirmation:'Format exact du coffret et disponibilité à confirmer.', busy:'Ajout à la simulation…', unavailable:'Indisponible dans la simulation' }
  const varies = product.slug === 'collection-3-miels-ilanga'
  const officialTerms = product.producer.slug === 'ilanga-nature' ? 'https://www.ilanga-nature.com/livraison' : product.productInformation.sourceUrl
  const photoLabels = locale === 'nl'
    ? { exact: 'Foto van het formaat', general: 'Indicatief beeld · geen foto van dit formaat' }
    : locale === 'en'
      ? { exact: 'Size-specific photo', general: 'Illustrative image · not a photo of this size' }
      : { exact: 'Photo du format', general: 'Visuel indicatif · pas une photo de ce format' }

  const formats = useMemo<ProductFormat[]>(
    () =>
      product.variants?.map((variant) => ({
        id: variant.id,
        label: variant.format_label,
        euros: variant.price_eur_equivalent,
        stock: variant.stock_quantity,
        imageUrl: variant.image_url ?? product.image_url,
        imageCredit: variant.verified_image_credit,
        contextImageUrl: variant.context_image_url,
      })) ?? [
        {
          id: product.id,
          label: product.productInformation.formatLabel,
          euros: product.price_eur_equivalent,
          stock: product.stock_quantity,
          imageUrl: product.image_url,
        },
      ],
    [product],
  )

  const [selectedFormat, setSelectedFormat] = useState<ProductFormat>(
    () => formats.find((format) => format.id === product.id) ?? formats[0]!,
  )
  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0)
  const [separateShipmentConfirmation, setSeparateShipmentConfirmation] = useState(false)
  const [isPending, startTransition] = useTransition()

  const shipping = getSellerShippingProfile(product.producer_id)
  const isConfirmationRequired = product.availabilityStatus === 'confirmation_required'
  const producerName = product.producer.name_default

  const baseProductName = getLocalizedContent(product.name_i18n, locale, product.name_default)
  const productName =
    formats.length > 1
      ? `${baseProductName.replace(/\s+(?:140|250)\s?g$/i, '')} ${selectedFormat.label}`
      : baseProductName

  const productDescription = getLocalizedContent(
    product.description_i18n,
    locale,
    product.description_default,
  )
  const shortDescription =
    getLocalizedContent(
      product.short_description_i18n ?? null,
      locale,
      product.short_description_default ?? '',
    ) || null

  const productInformation = useMemo(
    () => ({ ...product.productInformation, formatLabel: selectedFormat.label }),
    [product.productInformation, selectedFormat.label],
  )

  const galleryImages = useMemo(
    () => [...new Set([selectedFormat.imageUrl, ...(selectedFormat.contextImageUrl ? [selectedFormat.contextImageUrl] : []), ...product.images.slice(1)])],
    [product.images, selectedFormat.imageUrl, selectedFormat.contextImageUrl],
  )

  const generalPhoto = product.images[0] ?? product.image_url
  const productPhotoName = formats.length > 1 ? baseProductName.replace(/\s+(?:140|250)\s?g$/i, '') : baseProductName

  const [purchaseError, setPurchaseError] = useState('')

  function addToCart(confirmSeparateShipment = false) {
    if (locale === 'fr' && product.slug === 'miel-eucalyptus-ilanga' &&
        openPresentationCheckout('boutique', { format: selectedFormat.label === '140 g' ? '140' : '250' })) return
    setPurchaseError('')
    startTransition(async () => {
      const result = await addProductToCartAction(selectedFormat.id, confirmSeparateShipment)
      if (result.ok) {
        router.push('/products/cart')
        return
      }
      if (result.reason === 'separate_shipping_confirmation') {
        setSeparateShipmentConfirmation(true)
      } else {
        setPurchaseError('Cet article n’est plus disponible pour la simulation.')
      }
    })
  }

  return (
    <div data-lisiaro-product-detail className="relative flex h-full flex-col bg-[#0B0F15]">
      <div data-modal-scroll-root data-mtc-purchase-layout="product" className="flex-1 overflow-y-auto overscroll-contain pb-36">
        <div data-mtc-purchase-opening>
        <ProductGallery
          images={galleryImages}
          selectedIndex={selectedMediaIndex}
          onSelect={setSelectedMediaIndex}
          productName={productName}
          generalPhoto={selectedFormat.contextImageUrl ?? generalPhoto}
          generalName={productPhotoName}
          photoNote={formats.length > 1 ? {
            specific: selectedFormat.imageCredit
              ? `${photoLabels.exact} ${selectedFormat.label} · ${selectedFormat.imageCredit}`
              : null,
            general: photoLabels.general,
          } : undefined}
          productId={product.id}
          temporaryVisual={product.isTemporaryVisual}
          photoTone={getProductPhotoTone(product.category_id)}
        />

        <div data-mtc-purchase-summary>
        <div className="px-4 pt-5" data-pdp-intro>
          <p data-pdp-desktop data-pdp-kicker>{producerName}{productInformation.origin ? ` · ${productInformation.origin}` : ''}</p>
          <h1 className="text-[28px] font-black leading-tight text-white">{productName}</h1>

          {shortDescription ? (
            <p data-pdp-lead className="mt-2 text-[13px] font-medium leading-relaxed text-white/55">
              {shortDescription}
            </p>
          ) : null}

          <p data-pdp-desktop data-pdp-price-label>{t.price}</p>
          <p data-pdp-price className="mt-3 text-[24px] font-black text-white">
            {formatEuro(selectedFormat.euros)}
          </p>
          {isConfirmationRequired ? (
            <p data-pdp-mobile className="mt-1 text-[11px] font-semibold text-white/45">
              Prix indicatif partenaire, à confirmer avant paiement
            </p>
          ) : null}
          {isConfirmationRequired ? (
            <div data-pdp-mobile className="mt-4 rounded-xl border border-amber-200/20 bg-amber-200/[0.06] px-3 py-2.5">
              <p className="text-[12px] font-bold text-amber-100">Disponibilité à confirmer</p>
              <p className="mt-1 text-[11px] font-medium leading-relaxed text-amber-100/70">
                {product.availabilityNotice}
              </p>
            </div>
          ) : null}

          {isConfirmationRequired && <p data-pdp-desktop data-pdp-confirm>{varies ? t.confirmation : product.availabilityNotice}</p>}
          {formats.length > 1 ? (
            <div className="mt-4">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-white/40">
                Format
              </p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Choisir le format">
                {formats.map((format) => (
                  <button
                    key={format.id}
                    type="button"
                    aria-pressed={format.id === selectedFormat.id}
                    onClick={() => {
                      setSelectedFormat(format)
                      setSelectedMediaIndex(0)
                    }}
                    className={`rounded-xl border px-4 py-2.5 text-[13px] font-bold transition-colors ${
                      format.id === selectedFormat.id
                        ? 'border-lime-300 bg-lime-300/10 text-lime-300'
                        : 'border-white/15 bg-white/[0.04] text-white/70'
                    }`}
                  >
                    {format.label}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <div
            data-pdp-mobile
            className={`mt-4 grid ${productInformation.origin ? 'grid-cols-3' : 'grid-cols-2'} divide-x divide-white/[0.08] rounded-xl border border-white/[0.08] bg-white/[0.03] py-3`}
          >
            <div className="px-3">
              <p className="text-[10px] font-bold uppercase text-white/40">Livraison BE</p>
              <p className="mt-1 text-[11px] font-semibold leading-snug text-white/80">
                {shipping?.deliveryLabel ?? 'À confirmer'}
              </p>
            </div>
            {productInformation.origin ? (
              <div className="px-3">
                <p className="text-[10px] font-bold uppercase text-white/40">Origine</p>
                <p className="mt-1 text-[11px] font-semibold leading-snug text-white/80">
                  {productInformation.origin}
                </p>
              </div>
            ) : null}
            <div className="px-3">
              <p className="text-[10px] font-bold uppercase text-white/40">Retours et SAV</p>
              <p className="mt-1 text-[11px] font-semibold leading-snug text-white/80">
                Via le partenaire
              </p>
            </div>
          </div>
        </div>

        <Link
          href={`/producers/${product.producer.slug ?? product.producer.id}`}
          data-pdp-seller className="mt-5 flex items-center gap-3 border-y border-white/5 px-4 py-4"
        >
          <OrganizationLogo
            logoUrl={product.producer.visualAssets?.logo}
            size={40}
            className="h-10 w-10 shrink-0 rounded-md border border-white/10 bg-white object-contain p-1"
          />
          <div className="min-w-0 flex-1">
            <p data-pdp-mobile className="text-[10px] font-bold uppercase text-white/40">Vendu et expédié par</p>
            <p data-pdp-desktop data-pdp-kicker>{t.vendor}</p>
            <p className="mt-1 text-sm font-semibold text-white/85">{producerName}<span data-pdp-mobile> · Belgique</span></p>
          </div>
          <ChevronRight className="h-4 w-4 text-white/25" aria-hidden="true" />
        </Link>

      <footer data-mtc-purchase-actions className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/5 bg-[#0B0F15]/80 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-lg">
        <div data-lz-format-recap className="mb-2 flex items-end justify-between px-1">
          <p className="text-[11px] font-semibold text-white/48">{selectedFormat.label}</p>
          <p className="text-lg font-black text-white">{formatEuro(selectedFormat.euros)}</p>
        </div>
        {purchaseError && <p role="alert" className="mb-2 text-sm text-red-300">{purchaseError}</p>}
        <button
          type="button"
          disabled={isPending || selectedFormat.stock < 1}
          onClick={() => addToCart()}
          className="flex min-h-14 w-full items-center justify-center gap-2 rounded-2xl bg-lime-300 px-3 py-4 text-[15px] font-black text-[#0B0F15] disabled:opacity-60"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          <span data-pdp-mobile>{selectedFormat.stock < 1 ? 'Indisponible' : isPending ? 'Ajout en cours...' : 'Ajouter au panier'}</span>
          <span data-pdp-desktop>{selectedFormat.stock < 1 ? t.unavailable : isPending ? t.busy : t.tryCart}</span>
        </button>
        <p data-pdp-desktop data-pdp-disclaimer>{t.noCharge}</p>
        {productInformation.sourceUrl && <a data-pdp-desktop data-pdp-official href={productInformation.sourceUrl} target="_blank" rel="noopener noreferrer">{t.official} ↗</a>}
      </footer>
        </div>
        </div>

        <div data-mtc-purchase-description className="space-y-7 px-4 pt-6">
          <section data-pdp-about>
            <h2 className="text-base font-black text-white"><span data-pdp-mobile>À propos de ce produit</span><span data-pdp-desktop>{t.intro}</span></h2>
            <p className="mt-2 text-[14px] font-medium leading-relaxed text-white/65">
              {productDescription}
            </p>
          </section>

          {productInformation.contents?.length ? <section data-pdp-desktop data-pdp-contents aria-labelledby="pdp-contains-title">
            <h2 id="pdp-contains-title">{t.collection}</h2>
            <ul>{productInformation.contents.map(item => <li key={item}>{item}</li>)}</ul>
            {varies && <p>{t.varies}</p>}
          </section> : null}
          <ProductInformationSections information={productInformation} />
          <section data-pdp-desktop data-pdp-logistics aria-labelledby="pdp-logistics-title">
            <h2 id="pdp-logistics-title">{t.terms}</h2>
            <p>{t.vendorTerms}</p>
            {officialTerms && <a href={officialTerms} target="_blank" rel="noopener noreferrer">{producerName} ↗</a>}
          </section>

          {shipping && (
            <section data-pdp-mobile className="rounded-xl border border-white/8 bg-white/[0.03] p-4">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-lime-300" aria-hidden="true" />
                <h2 className="text-sm font-black text-white">Livraison en Belgique</h2>
              </div>
              <p className="mt-3 text-sm font-medium text-white/65">
                {shipping.deliveryLabel} · offerte dès {formatEuro(shipping.freeThresholdEur)}
              </p>
            </section>
          )}

          <section data-pdp-mobile>
            <h2 className="text-base font-black text-white">Conditions et retours</h2>
            <p className="mt-2 text-[13px] font-medium leading-relaxed text-white/55">
              Le partenaire vendeur assure l&apos;expédition, le SAV et les retours. Les conditions
              détaillées sont accessibles avant la confirmation de commande.
            </p>
          </section>
        </div>

        <ProductReviews productId={product.id} />

        <ProductRelated products={relatedProducts} producerName={producerName} />
      </div>

      {separateShipmentConfirmation && (
        <div data-mtc-purchase-shipment className="absolute inset-x-4 bottom-24 z-30 rounded-2xl border border-white/10 bg-[#181D24] p-4 shadow-2xl">
          <p className="text-sm font-bold text-white">Expédition séparée</p>
          <p className="mt-1 text-[13px] text-white/55">
            Ce produit sera vendu et expédié séparément par {producerName}. Ses frais de livraison
            et conditions s&apos;appliquent séparément.
          </p>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={() => setSeparateShipmentConfirmation(false)}
              className="flex-1 rounded-xl border border-white/10 py-3 text-sm font-bold text-white/65"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={() => addToCart(true)}
              className="flex-1 rounded-xl bg-lime-300 py-3 text-sm font-black text-[#0B0F15]"
            >
              <span data-pdp-mobile>Ajouter au panier</span><span data-pdp-desktop>{t.tryCart}</span>
            </button>
          </div>
        </div>
      )}


    </div>
  )
}
