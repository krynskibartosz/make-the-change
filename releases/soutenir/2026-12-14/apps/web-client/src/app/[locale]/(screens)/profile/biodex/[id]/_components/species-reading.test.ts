import { describe, expect, it } from 'vitest'
import type { SpeciesContext } from '@/types/species'
import { getSpeciesReading } from './species-reading'

const record = (input: Partial<SpeciesContext> = {}): SpeciesContext => ({
  scientific_name: 'Editorial fixture',
  description_default: '',
  ...input,
} as SpeciesContext)

describe('species ecological reading', () => {
  it('keeps structured facts in order without splitting punctuation or deduplicating', () => {
    const habitat = ['Canopée · zone d’observation', 'Forêt', 'Forêt', 'Zone confidentielle (Z2)']
    const threats = ['Pression (terme source)', 'Contexte · précisions', 'Arbres matures', 'Arbres matures']
    const reading = getSpeciesReading(record({ habitat, threats }), 'fr')
    expect(reading.habitat).toEqual(habitat.slice(0, -1)) // existing technical-zone exclusion
    expect(reading.pressures).toEqual(threats)
  })

  it('preserves empty groups so the UI can omit them', () => {
    const reading = getSpeciesReading(record(), 'fr')
    expect(reading.habitat).toEqual([])
    expect(reading.pressures).toEqual([])
  })

  it.each([
    ['fr', ['Perte et fragmentation des habitats', 'collisions routières', 'pesticides']],
    ['en', ['Habitat loss and fragmentation', 'road collisions', 'pesticides']],
    ['nl', ['Verlies en versnippering van leefgebied', 'verkeer', 'pesticiden']],
  ] as const)('uses the three explicitly authored hedgehog pressures in %s', (locale, pressures) => {
    const reading = getSpeciesReading(record({ scientific_name: 'Erinaceus europaeus' }), locale)
    expect(reading.pressures).toEqual(pressures)
    expect(typeof reading.habitat).toBe('string')
  })

  it('leaves editorial prose intact and does not create an empty threat list', () => {
    const reading = getSpeciesReading(record({ scientific_name: 'Acropora muricata' }), 'nl')
    expect(reading.habitat).toBe('Rifhellingen en lagunes')
    expect(reading.pressures).toBe('')
    expect(reading.sources.length).toBeGreaterThan(0)
  })
})
