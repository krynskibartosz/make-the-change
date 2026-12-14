import 'server-only'
import { localizedCatalogueFields } from './localized-catalogue'
import { getSimulationRules, publishedLisiaroCatalogue, publishedLisiaroItem, type CatalogueItem } from './lisiaro-data'

type StandardContent = {
  name_default?: string | null
  name_i18n?: unknown
  description_default?: string | null
  description_i18n?: unknown
}
type ContentKind = 'project' | 'product' | 'species'
type ShortFields = { short_description_default?: string | null; short_description_i18n?: unknown }
import { ILANGA_BENEFIT, simulationBenefitFor, type SimulationRules } from './simulation-quote'

type BenefitContent = { title: string; description: string; imageUrl: string }

function applyContent<T extends StandardContent>(value: T, item: CatalogueItem): T {
  const next = {
    ...value,
    name_default: item.title,
    name_i18n: { ...(typeof value.name_i18n==='object' ? value.name_i18n : {}), ...localizedCatalogueFields(item, 'title') },
    description_default: item.summary,
    description_i18n: { ...(typeof value.description_i18n==='object' ? value.description_i18n : {}), ...localizedCatalogueFields(item, 'summary') },
  }
  if (item.imagePath && 'image_url' in next) Object.assign(next,{image_url:item.imagePath})
  if(item.imagePath&&item.kind==='species')Object.assign(next,{studio_portrait:item.imagePath,studio_portrait_credit:item.editorial?.illustrationCredit})
  if(item.imagePath&&item.kind==='product'&&'images' in next&&Array.isArray(next.images))
    Object.assign(next,{images:[item.imagePath,...next.images.filter(x=>typeof x==='string'&&x!==item.imagePath)]})
  if (item.imagePath && 'hero_image_url' in next) Object.assign(next,{hero_image_url:item.imagePath})
  if ('short_description_default' in next) {
    const short = (next as ShortFields).short_description_i18n
    Object.assign(next, {
      short_description_default: item.summary,
      short_description_i18n: { ...(typeof short === 'object' ? short : {}), fr:item.summary },
    })
  }
  return next
}

export async function overlayLisiaroContent<T extends StandardContent>(
  kind: ContentKind, slug: string, value: T | null,
): Promise<T | null> {
  if (!value) return null
  const item = await publishedLisiaroItem(kind, slug)
  return item ? applyContent(value, item) : value
}

const applyBenefit = <T extends BenefitContent>(value: T, item: CatalogueItem): T =>
  ({ ...value, title:item.title, description:item.summary, imageUrl:item.imagePath??value.imageUrl })

export async function overlayLisiaroBenefit<T extends BenefitContent>(
  id: string, value: T | undefined,
): Promise<T | undefined> {
  if (!value) return undefined
  const item = await publishedLisiaroItem('benefit',id)
  const detail = item ? applyBenefit(value,item) : value
  return id === ILANGA_BENEFIT ? applyBenefitRules(detail, await getSimulationRules()) : detail
}

async function applyPublishedList<T>(
  kind: ContentKind | 'benefit', values: T[], slugOf: (value: T) => string | null,
  apply: (value: T, item: CatalogueItem) => T,
): Promise<T[]> {
  const catalogue = await publishedLisiaroCatalogue(kind)
  if (!catalogue?.length) return values
  const bySlug = new Map(catalogue.map(item => [item.slug, item]))
  return values.map(value => {
    const slug = slugOf(value)
    const item = slug ? bySlug.get(slug) : undefined
    return item ? apply(value, item) : value
  })
}

// Apply approved editorial updates only to entries with a real, existing route.
export function overlayLisiaroContentList<T extends StandardContent>(
  kind: ContentKind, values: T[], slugOf: (value: T) => string | null,
) {
  return applyPublishedList(kind, values, slugOf, applyContent)
}

function applyBenefitRules<T extends BenefitContent>(value: T, rules: SimulationRules | null): T {
  // Do not alter unrelated or merely editorial projections.
  if (!('priceCredits' in value) || !('type' in value) || value.type !== 'discount') return value
  const override = rules?.benefits.find(rule => rule.id === ILANGA_BENEFIT)
  if (rules && !override) return value
  const rule = rules ? simulationBenefitFor(ILANGA_BENEFIT,rules) : null
  if (!rule || rule.discountBps === 0) return { ...value, imageBadge:'Remise indisponible', simulationDiscountBps:0, status:'coming_soon' }
  const percent = new Intl.NumberFormat('fr-BE',{maximumFractionDigits:2}).format(rule.discountBps/100)
  return {
    ...value, priceCredits:rule.creditCost, simulationDiscountBps:rule.discountBps,
    imageBadge:`−${percent} % à débloquer`,
    whatYouGet:`Une remise de ${percent} % appliquée au coffret éligible lors de la simulation.`,
    howItWorks:[
      `Confirme l’utilisation de ${new Intl.NumberFormat('fr-BE').format(rule.creditCost)} Crédits Impact simulés.`,
      'Ajoute le coffret éligible à ton panier.',
      'La remise apparaît avant de terminer la simulation.',
    ],
  }
}

export async function overlayLisiaroBenefitList<T extends BenefitContent & { id: string }>(values: T[]) {
  const details = await applyPublishedList('benefit', values, value => value.id, applyBenefit)
  if (!details.some(value => value.id === ILANGA_BENEFIT && 'type' in value && value.type === 'discount')) return details
  const rules = await getSimulationRules()
  return details.map(value => value.id === ILANGA_BENEFIT ? applyBenefitRules(value,rules) : value)
}
