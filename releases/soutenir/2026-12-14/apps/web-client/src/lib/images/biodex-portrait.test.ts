import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { MOCK_SPECIES } from '@/lib/mock/mock-biodex'
import { getBiodexPortrait } from './biodex-portrait'

const publicRoot = fileURLToPath(new URL('../../../public', import.meta.url))

describe('BioDex portrait registry', () => {
  it('covers the 30 mock taxa without duplicate assets and keeps each derivative present', () => {
    expect(MOCK_SPECIES).toHaveLength(30)
    const assets = new Set<string>()
    for (const species of MOCK_SPECIES) {
      const portrait = getBiodexPortrait(species.id, species.scientific_name)
      expect(portrait).not.toBeNull()
      if (!portrait) throw new Error(`Missing portrait: ${species.id}`)
      expect(existsSync(publicRoot + portrait.portrait)).toBe(true)
      expect(existsSync(publicRoot + portrait.thumbnail)).toBe(true)
      expect(species.image_provenance).toBe('generated_illustration')
      assets.add(portrait.portrait)
    }
    expect(assets.size).toBe(30)
  })

  it('refuses a close species and does not inherit lookups from the object prototype', () => {
    expect(getBiodexPortrait('species-abeille-noire', 'Apis mellifera ligustica')).toBeNull()
    expect(getBiodexPortrait('__proto__')).toBeNull()
  })
})
