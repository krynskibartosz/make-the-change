import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getMockSpeciesContext } from '@/lib/mock/mock-biodex'
import { MOCK_SPECIES_LITTLE_OWL_ID } from '@/lib/mock/mock-ids'
import { getBiodexPreviewData } from './biodex-preview.service'
import { getSpeciesContextList } from './species-context.service'

vi.mock('./species-context.service', () => ({ getSpeciesContextList: vi.fn() }))

describe('BioDex preview with direct species links', () => {
  beforeEach(() => {
    vi.mocked(getSpeciesContextList).mockReset()
  })

  it('does not make up species links when the catalog is empty', async () => {
    vi.mocked(getSpeciesContextList).mockResolvedValue([])

    const result = await getBiodexPreviewData({
      unlockedLimit: 0,
      lockedLimit: 4,
      allowFallback: false,
    })

    expect(result.lockedSpecies).toEqual([])
    expect(result.totalCount).toBe(0)
  })

  it('keeps the existing owl route and identifies the Malagasy species consistently', async () => {
    const species = await getMockSpeciesContext(MOCK_SPECIES_LITTLE_OWL_ID)
    expect(species).toMatchObject({
      id: MOCK_SPECIES_LITTLE_OWL_ID,
      name_default: 'Chevêche à sourcils blancs',
      scientific_name: 'Athene superciliaris',
      origin_country: 'Madagascar',
      image_provenance: 'generated_illustration',
      habitat: ['Forêts et boisements', 'Forêts humides', 'Fourrés épineux'],
    })
    expect(species?.description_default).not.toContain('Chouette chevêche')
    expect(species?.weight).toBeUndefined()
    expect(species?.size).toBeUndefined()
    expect(species?.associated_projects?.[0]?.impact).toBeNull()
  })
})
