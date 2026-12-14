import {isStudioPublicMedia} from './studio-media'
import { getImageProps } from 'next/image'

const DETAIL_PHOTO_SIZES = '(min-width: 60rem) 840px, (min-width: 48rem) 720px, 100vw'

const PHOTO_SIZES = {
  projectCard: '(min-width: 80rem) 510px, (min-width: 64rem) 48vw, (min-width: 48rem) calc((100vw - 72px) / 2), calc(100vw - 32px)',
  detail: DETAIL_PHOTO_SIZES,
  projectCarnetHero: `(min-width: 64rem) and (hover: hover) and (pointer: fine) min(54vw, 736px), ${DETAIL_PHOTO_SIZES}`,
  advantageDetail: '(min-width: 63rem) 960px, (min-width: 48rem) calc(100vw - 48px), 100vw',
  productDetail: '(min-width: 48rem) 360px, 100vw',
  advantageCard: '(min-width: 75rem) 540px, (min-width: 64rem) 46vw, calc(100vw - 32px)',
  shopEditorialCard: '(min-width: 80rem) 402px, (min-width: 64rem) 33vw, (min-width: 48rem) 31vw, calc((100vw - 48px) / 2)',
  productCard: '(min-width: 80rem) 304px, (min-width: 64rem) 32vw, calc((100vw - 66px) / 2)',
  small: '96px',
  speciesCard: '(min-width: 84rem) 290px, (min-width: 80rem) 22vw, (min-width: 64rem) 29vw, calc((100vw - 72px) / 2)',
  editorialHero: '(min-width: 75rem) 1120px, calc(100vw - 2rem)',
  editorialInline: '(min-width: 48rem) 688px, calc(100vw - 3rem)',
  fixedProjectCard: '288px',
  fixedProductCard: '144px',
  newsThumb: '(min-width: 40rem) 112px, 96px',
  producerCard: '(min-width: 80rem) 22vw, (min-width: 64rem) 30vw, (min-width: 40rem) 46vw, calc(100vw - 2rem)',

} as const

/** Keep the same native img source as a fallback. Only local rasters get an optimized srcset. */
export function photoSrcSet(src: string | null | undefined, type: keyof typeof PHOTO_SIZES) {
  if (typeof src !== 'string' || isStudioPublicMedia(src) || !/^\/(?!\/)[^?#]+\.(?:png|jpe?g|webp|avif)$/i.test(src)) return {}
  const sizes = PHOTO_SIZES[type]
  const { props } = getImageProps({ src, alt: '', fill: true, sizes })
  return { srcSet: props.srcSet, sizes }
}

/** These existing partner files are isolated packshots, not field or ambience photos. */
export function isLocalPackshot(src: string) {
  if (/^\/images\/lisiaro\/media\/(?:produits-ilanga\/(?:eucalyptus|litchi)-140|produits-habeebee\/bee-surprised-(?:ouvert|ferme))\.webp$/.test(src)) return true
  return /^\/new-product-img-to-integrate\/(?:ilanga-miel-[\w-]+|ilanga-collection-3-miels|habeebee-(?:savon-doux|shampoing-solide))\.webp$/.test(src)
}
