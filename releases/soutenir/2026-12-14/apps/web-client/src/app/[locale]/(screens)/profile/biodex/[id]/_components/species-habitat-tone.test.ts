import { describe, expect, it } from 'vitest'
import { getSpeciesHabitatTone } from './species-habitat-tone'

describe('species habitat decoration', () => {
  it.each([
    [['Récifs coralliens peu profonds', 'Lagons'], 'marine'],
    [['Forêts pluviales', 'Lisières forestières'], 'woodland'],
    [['Champs agricoles', 'Prairies fleuries', 'Jardins'], 'meadow'],
    [['Prairies boisées', 'Haies', 'Jardins'], 'woodland'],
    [['Cours d’eau', 'Zones de transition'], undefined],
    [['Zones côtières'], undefined],
    [['Prairies boisées'], undefined],
    [[], undefined],
    [null, undefined],
  ] as const)('uses only an explicit unambiguous habitat (%j)', (habitat, expected) => {
    expect(getSpeciesHabitatTone({ habitat: habitat ? [...habitat] : habitat })).toBe(expected)
  })
})
