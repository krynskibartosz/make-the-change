'use client'

import { botanicalProductImage } from '@/lib/media/product-media-role'
import { isLocalPackshot, photoSrcSet } from '@/lib/media/photo-srcset'
import { Maximize2, Package, X } from 'lucide-react'
import { getImageProps } from 'next/image'
import { useEffect, useId, useRef, useState } from 'react'
import { useLocale } from 'next-intl'
import { sanitizeImageUrl } from '@/lib/image-url'
import { ProductShareButton } from './product-share-button'
import type { ProductPhotoTone } from '../product-photo-tone'

type Props = {
  images: string[]
  selectedIndex: number
  onSelect: (index: number) => void
  productName: string
  generalName: string
  generalPhoto: string
  photoNote?: { specific: string | null; general: string }
  productId: string
  photoTone: ProductPhotoTone
  temporaryVisual?: boolean
}

export function ProductGallery({
  images, selectedIndex, onSelect, productName, generalName, generalPhoto, photoNote, productId, photoTone, temporaryVisual,
}: Props) {
  const locale = useLocale()
  const labels = locale === 'en' ? {zoom:'Enlarge photo', close:'Close', illustrative:'Illustrative image. The exact product may differ.', context:'Lifestyle image'} : locale === 'nl' ? {zoom:'Foto vergroten', close:'Sluiten', illustrative:'Illustratieve foto. Het product kan verschillen.', context:'Sfeerbeeld'} : {zoom:'Agrandir la photo', close:'Fermer', illustrative:'Visuel indicatif. Le produit exact peut différer.', context:'Image d’ambiance'}
  const viewer = useRef<HTMLDialogElement>(null)
  const openButton = useRef<HTMLButtonElement>(null)
  const dialogTitle = useId()
  const [zoomOpen, setZoomOpen] = useState(false)
  const preferred = sanitizeImageUrl(images[selectedIndex] ?? images[0])
  const preferredBotanical = botanicalProductImage(preferred, locale)
  const botanicalCaption = locale === 'en' ? 'Botanical context · Ilanga Nature' : locale === 'nl'
    ? 'Botanische context · Ilanga Nature' : 'Image botanique · Ilanga Nature'
  const [unavailable, setUnavailable] = useState<string[]>([])
  const useGeneral = Boolean(preferred && unavailable.includes(preferred))
  const coverImage = useGeneral ? (preferredBotanical ? undefined : sanitizeImageUrl(generalPhoto)) : preferred
  const botanical = botanicalProductImage(coverImage, locale)
  const beeBoxDetail = '/images/lisiaro/media/produits-habeebee/bee-surprised-ferme.webp'
  const isBeeBoxDetail = coverImage === beeBoxDetail
  const beeBoxLabel = locale === 'en' ? 'Closed gift box' : locale === 'nl' ? 'Gesloten geschenkdoos' : 'Coffret fermé'
  const isBoxCrop = coverImage === '/new-product-img-to-integrate/ilanga-collection-3-miels-detail.webp'
  const cropCopy = locale === 'en'
    ? { title: 'Box detail', alt: 'Close-up of the jars in the illustrative box image', note: 'Crop of the illustrative image. The assortment may vary.' }
    : locale === 'nl'
      ? { title: 'Detail van de doos', alt: 'Close-up van de potten op de illustratieve foto', note: 'Uitsnede van de illustratieve foto. De samenstelling kan variëren.' }
      : { title: 'Détail du coffret', alt: 'Gros plan sur les pots du coffret illustré', note: 'Recadrage du visuel indicatif. L’assortiment peut varier.' }
  const documented = selectedIndex === 0 && !useGeneral && !botanical && Boolean(photoNote?.specific)
  const isPackshot = selectedIndex === 0 && Boolean(coverImage && (documented || isLocalPackshot(coverImage)))
  const imageAlt = botanical ?? (isBeeBoxDetail ? beeBoxLabel : isBoxCrop ? cropCopy.alt : photoNote && !documented ? generalName : productName)
  const remotePhoto = (documented || botanical) && coverImage?.startsWith('https://www.ilanga-nature.com/')
    ? getImageProps({ src: coverImage, alt: imageAlt, fill: true, sizes: '(min-width: 64rem) 720px, 100vw' }).props
    : null
  const imageRef = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const node = imageRef.current
    if ((documented || botanical) && preferred && node?.complete && node.naturalWidth === 0) {
      setUnavailable((previous) => previous.includes(preferred) ? previous : [...previous, preferred])
    }
  }, [botanical, documented, preferred])

  return (
    <div data-product-photo-light={photoTone} data-lz-organic-light>
    <div
      data-mtc-purchase-cover
      data-product-atmosphere={photoTone}
      data-pdp-botanical={botanical ? '' : undefined}
      className="relative aspect-[4/3] max-h-[360px] w-full overflow-hidden border-b border-white/10 bg-white/5"
    >
      {coverImage ? (
        <img
          key={coverImage}
          ref={imageRef}
          src={remotePhoto?.src ?? coverImage}
          {...(remotePhoto
            ? { srcSet: remotePhoto.srcSet, sizes: remotePhoto.sizes }
            : photoSrcSet(coverImage, isPackshot ? 'productDetail' : 'detail'))}
          onError={preferred && !useGeneral && (documented || botanical) ? () => setUnavailable((previous) => previous.includes(preferred) ? previous : [...previous, preferred]) : undefined}
          data-mtc-photo-package={isPackshot || undefined}
          alt={imageAlt}
          data-pdp-crop={isBoxCrop || undefined}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full items-center justify-center">
          <Package className="h-16 w-16 text-white/25" aria-hidden="true" />
        </div>
      )}
      <div className="mtc-cover-fade absolute inset-0 bg-gradient-to-t from-[#0B0F15] via-transparent to-black/40" />
      <div className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))]">
        <ProductShareButton productName={productName} productId={productId} />
      </div>
      {coverImage && <div data-pdp-desktop data-pdp-zoom>
        <button ref={openButton} type="button" onClick={() => { viewer.current?.showModal(); setZoomOpen(true) }}>
          <Maximize2 size={16} aria-hidden />{labels.zoom}
        </button>
      </div>}
      {selectedIndex > 0 ? (
        <span data-mtc-media className="absolute left-4 top-[max(1rem,env(safe-area-inset-top))] rounded-full bg-black/70 px-2.5 py-1 text-[10px] font-bold text-white">
          {isBoxCrop ? cropCopy.title : isBeeBoxDetail ? beeBoxLabel : botanical ? botanicalCaption : labels.context}
        </span>
      ) : null}
      {coverImage && selectedIndex === 0 && photoNote ? (
        <span data-mtc-media data-product-photo-note className="absolute bottom-3 right-4 rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white" aria-live="polite">
          {botanical ? botanicalCaption : documented ? photoNote.specific : photoNote.general}
        </span>
      ) : null}
      {images.length > 1 ? (
        <div
          className="absolute bottom-3 left-4 flex gap-2"
          data-pdp-thumbs aria-label="Photos du produit"
          role="group"
        >
          {images.map((imageUrl, index) => {
            const thumbnail = sanitizeImageUrl(imageUrl)
            return (
              <button
                key={imageUrl}
                type="button"
                aria-label={index === 0 ? productName : imageUrl === beeBoxDetail ? beeBoxLabel : imageUrl.endsWith('/ilanga-collection-3-miels-detail.webp') ? cropCopy.title : botanicalProductImage(imageUrl, locale) ?? labels.context}
                aria-pressed={index === selectedIndex}
                onClick={() => onSelect(index)}
                className={`h-12 w-12 overflow-hidden rounded-lg border-2 bg-[#0B0F15] ${
                  index === selectedIndex ? 'border-lime-300' : 'border-white/30'
                }`}
              >
                {thumbnail ? (
                  <img src={thumbnail} {...photoSrcSet(thumbnail, 'newsThumb')} loading="lazy" decoding="async" alt="" className="h-full w-full object-cover" />
                ) : null}
              </button>
            )
          })}
        </div>
      ) : null}
    </div>
    {temporaryVisual && !botanical && !documented && <p data-pdp-desktop data-pdp-caption>{isBoxCrop ? cropCopy.note : labels.illustrative}</p>}
    {coverImage && <dialog ref={viewer} aria-labelledby={dialogTitle} data-pdp-gallery-dialog
      onClose={() => { setZoomOpen(false); openButton.current?.focus() }}
      onKeyDown={event => { if (event.key === 'Escape') event.stopPropagation() }}>
      <div>
        <h2 id={dialogTitle}>{isBoxCrop ? cropCopy.title : isBeeBoxDetail ? beeBoxLabel : botanical ? botanical : selectedIndex > 0 ? labels.context : imageAlt}</h2>
        <button type="button" aria-label={labels.close} onClick={() => viewer.current?.close()}><X size={21} aria-hidden /></button>
      </div>
      {zoomOpen && <img src={remotePhoto?.src ?? coverImage} alt={imageAlt} />}
    </dialog>}
    </div>
  )
}
