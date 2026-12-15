import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { MOCK_SPECIES } from '@/lib/mock/mock-biodex'
import { biodexCardSources, biodexHeroSources, getBiodexPortrait } from './biodex-portrait'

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
      for (const { srcSet } of [biodexCardSources(portrait), biodexHeroSources(portrait)]) {
        for (const candidate of srcSet.split(', ')) expect(existsSync(publicRoot + candidate.split(' ')[0])).toBe(true)
      }
      expect(species.image_provenance).toBe('generated_illustration')
      assets.add(portrait.portrait)
    }
    expect(assets.size).toBe(30)
  })

  it('keeps auto sizing on lazy cards only and preserves the original detail source', () => {
    const portrait = getBiodexPortrait('species-abeille-noire')!
    expect(biodexCardSources(portrait).sizes).toMatch(/^auto,/)
    expect(biodexCardSources(portrait, true).sizes).not.toMatch(/^auto,/)
    expect(biodexHeroSources(portrait).srcSet).toContain('-896.webp 896w')
    expect(biodexHeroSources(portrait).srcSet).toContain(portrait.portrait + ' 1254w')
    const vari = getBiodexPortrait('species-vari-noir-blanc')!
    expect(biodexHeroSources(vari).srcSet).not.toContain('896w')
    expect(biodexHeroSources(vari).srcSet).toContain(vari.portrait + ' 627w')
  })

  it('refuses a close species and does not inherit lookups from the object prototype', () => {
    expect(getBiodexPortrait('species-abeille-noire', 'Apis mellifera ligustica')).toBeNull()
    expect(getBiodexPortrait('__proto__')).toBeNull()
  })
})
