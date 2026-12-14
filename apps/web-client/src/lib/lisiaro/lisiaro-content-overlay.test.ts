import { beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))
vi.mock('./lisiaro-data', () => ({
  publishedLisiaroCatalogue: vi.fn(),
  publishedLisiaroItem: vi.fn(),
}))

import { overlayLisiaroBenefitList, overlayLisiaroContent, overlayLisiaroContentList } from './lisiaro-content-overlay'
import { publishedLisiaroCatalogue, publishedLisiaroItem, type CatalogueItem } from './lisiaro-data'

const base = {
  slug: 'fiche-existante', name_default: 'Nom initial', name_i18n: { fr: 'Nom initial', en: 'Original label' },
  description_default: 'Texte initial', short_description_default: 'Résumé initial',
  short_description_i18n: { en: 'Original summary' }, image_url: '/images/exemple.png', price: 20,
}
const item = (kind: CatalogueItem['kind'], slug = base.slug): CatalogueItem => ({
  kind, slug, title: 'Titre publié', summary: 'Texte publié', imagePath: '/images/publie.png', projectSlug: null,
})

describe('public Lisiaro publication projection', () => {
  beforeEach(() => vi.resetAllMocks())

  it.each(['project', 'product', 'species'] as const)('uses the same editorial values for the %s on its listing and detail', async kind => {
    vi.mocked(publishedLisiaroCatalogue).mockResolvedValue([item(kind), item(kind, 'sans-route')])
    vi.mocked(publishedLisiaroItem).mockResolvedValue(item(kind))
    const rows = await overlayLisiaroContentList(kind, [base], row => row.slug)
    const detail = await overlayLisiaroContent(kind, base.slug, base)
    expect(rows).toEqual([detail])
    expect(rows[0]).toMatchObject({
      name_i18n: { fr: 'Titre publié', en: 'Original label' }, short_description_i18n: { fr: 'Texte publié', en: 'Original summary' },
      image_url: '/images/publie.png', price: 20,
    })
    expect(base.name_default).toBe('Nom initial')
    expect(publishedLisiaroCatalogue).toHaveBeenCalledOnce()
  })

  it.each([{ result: [] }, { result: null }])('preserves fixtures when there is no approved projection or the backend is unavailable', async ({ result }) => {
    vi.mocked(publishedLisiaroCatalogue).mockResolvedValue(result)
    const visible = [base]
    expect(await overlayLisiaroContentList('product', visible, row => row.slug)).toBe(visible)
  })

  it('updates benefit descriptions without changing eligibility or the credit cost', async () => {
    vi.mocked(publishedLisiaroCatalogue).mockResolvedValue([item('benefit')])
    expect(await overlayLisiaroBenefitList([{
      id: base.slug, title: 'Avant', description: 'Avant', imageUrl: '/images/exemple.png', priceCredits: 200, status: 'available',
    }])).toEqual([{
      id: base.slug, title: 'Titre publié', description: 'Texte publié', imageUrl: '/images/publie.png', priceCredits: 200, status: 'available',
    }])
  })
})
