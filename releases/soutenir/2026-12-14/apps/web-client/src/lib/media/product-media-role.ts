const botanical: Readonly<Record<string, {fr:string;en:string;nl:string}>> = {
  '1733': {fr:'Fleurs d’eucalyptus',en:'Eucalyptus flowers',nl:'Eucalyptusbloemen'},
  '1734': {fr:'Fleurs de litchi',en:'Lychee flowers',nl:'Lycheebloemen'},
}

export function botanicalProductImage(src: string | null | undefined, locale: string) {
  if (!src) return undefined
  try {
    const url = new URL(src)
    if (url.protocol !== 'https:' || url.hostname !== 'www.ilanga-nature.com') return undefined
    const id = /^\/web\/image\/product\.image\/(1733|1734)\//.exec(url.pathname)?.[1]
    if (!id) return undefined
    return botanical[id]?.[locale === 'en' || locale === 'nl' ? locale : 'fr']
  } catch {
    return undefined
  }
}

export function knownRewardImage(projectSlug: string, tier: {id:string;rewardType:string;rewardLabel?:string | null}) {
  if (
    ['ruchers-apiculteurs-independants-antsirabe','miellerie-manakara-ilanga-nature','mielleries-mobile-ilanga-nature'].includes(projectSlug)
    && tier.id === 'box-miel' && tier.rewardType === 'physical' && tier.rewardLabel === 'Box miel Ilanga'
  ) return '/new-product-img-to-integrate/ilanga-collection-3-miels.webp'
  return null
}

export function isIndicativeHoneyPackshot(src: string | null | undefined) {
  return src === '/new-product-img-to-integrate/ilanga-miel-eucalyptus.webp'
    || src === '/new-product-img-to-integrate/ilanga-miel-litchi.webp'
}

export function indicativeVisualLabel(locale: string) {
  return locale === 'en' ? 'Illustrative image' : locale === 'nl' ? 'Illustratief beeld' : 'Visuel indicatif'
}
