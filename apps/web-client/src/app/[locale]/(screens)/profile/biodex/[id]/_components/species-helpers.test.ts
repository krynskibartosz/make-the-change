import { describe, expect, it } from 'vitest'
import type { SpeciesContext } from '@/types/species'
import { getSpeciesHeroImage } from './species-helpers'

function createSpecies(scientificName: string): SpeciesContext {
  return {
    id: `species-${scientificName.toLowerCase().replaceAll(' ', '-')}`,
    name_default: scientificName,
    scientific_name: scientificName,
    description_default: '',
    conservation_status: 'LC',
    image_url: null,
    faction: 'melli',
    associated_projects: null,
    associated_producers: null,
    associated_challenges: null,
    user_status: null,
  }
}

describe('getSpeciesHeroImage', () => {
  it('uses the BioDex portrait when the ID and taxon agree', () => {
    const species = { ...createSpecies('Apis mellifera unicolor'), id: 'species-abeille-noire' }
    expect(getSpeciesHeroImage(species)).toBe('/images/biodex/portraits-v1/portraits/01-apis-mellifera-unicolor.webp')
  })

  it('keeps an existing image rather than assigning a different taxon', () => {
    const species = { ...createSpecies('Calumma parsonii'), id: 'species-abeille-noire', image_url: '/images/custom.webp' }
    expect(getSpeciesHeroImage(species)).toBe('/images/custom.webp')
  })

  it('does not use a bee picture when an unknown species has no artwork', () => {
    expect(getSpeciesHeroImage(createSpecies('Unknown species'))).toBeNull()
  })
})
