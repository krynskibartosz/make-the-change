import { getSimulationRules, publishedProducerProfiles } from '@/lib/lisiaro/lisiaro-data'
import { fixtureRules, simulationProduct } from '@/lib/lisiaro/simulation-quote'
import { overlayLisiaroContent } from '@/lib/lisiaro/lisiaro-content-overlay'
import { unstable_cache } from 'next/cache'
import {
  getMockProductByIdentifier,
  type MockProductSeed,
  type ProductVariant,
} from '@/app/[locale]/(screens)/products/_features/mock-products'

export type { ProductVariant }

export type ProductWithRelations = MockProductSeed

async function _getPublicProductById(idOrSlug: string): Promise<ProductWithRelations | null> {
  return getMockProductByIdentifier(idOrSlug)
}

const getBasePublicProductById = unstable_cache(
  _getPublicProductById,
  ['mock-product-detail-ilanga-variant-photos-v4'],
  {
    revalidate: 3600,
    tags: ['products-list'],
  },
)

export async function getPublicProductById(id: string): Promise<ProductWithRelations | null> {
  const [product, rules, profiles] = await Promise.all([getBasePublicProductById(id), getSimulationRules(), publishedProducerProfiles()])
  if (!product) return null
  const p = simulationProduct(product, rules ?? fixtureRules)
  const producer = profiles.find(row => row.slug === p.producer.slug)
  return overlayLisiaroContent('product', p.slug, producer ? {
    ...p, producer: { ...p.producer, name_default:producer.displayName, name_i18n:null,
      visualAssets: { ...p.producer.visualAssets, logo: producer.logoPath ?? p.producer.visualAssets?.logo },
      contact_website:producer.website ?? p.producer.contact_website,
      description_default:producer.description ?? p.producer.description_default }
  } : p)
}
