import { describe, expect, it } from 'vitest'
import type { SpeciesContext } from '@/types/species'
import { buildBiodexCatalogue, matchesBiodexCatalogue, normalizeBiodexSearch } from './biodex-catalogue'

const bird: SpeciesContext = {
  id: 'bird',
  name_default: 'Chevêche',
  scientific_name: 'Athene superciliaris',
  description_default: '',
  conservation_status: '',
  image_url: null,
  faction: 'sylva',
  associated_projects: [
    { id: 'old', slug: 'unavailable', name: 'Unlisted', type: '', role: '', impact: null, userParticipation: true },
    { id: 'proj', slug: null, name: 'Available', type: '', role: '', impact: null, userParticipation: true },
  ],
  associated_producers: null,
  associated_challenges: null,
  user_status: { isUnlocked: true, unlockedDate: '2026-01-01', unlockSource: 'prototype_checkout_unlock', progressionLevel: 1 },
}

describe('public BioDex catalogue', () => {
  it('only accepts listed projects and deduplicates relationship directions', () => {
    const { entries, projects } = buildBiodexCatalogue([bird], [
      { id: 'proj', slug: 'field-work', label: 'Field work', speciesIds: ['bird'] },
      { id: 'other', slug: 'grove', label: 'Grove', speciesIds: [] },
      { id: null, slug: 'meadow', label: 'Meadow', speciesIds: ['bird'] },
    ])
    expect(entries[0]?.projectSlugs).toEqual(['field-work', 'meadow'])
    expect(projects.map(p => p.slug)).toEqual(['field-work', 'meadow'])
    expect(entries[0]).not.toHaveProperty('user_status')
    expect(entries[0]).not.toHaveProperty('associated_projects')
  })

  it('matches common and scientific names and intersects project filters', () => {
    const { entries: [entry] } = buildBiodexCatalogue([bird], [
      { id: 'proj', slug: 'field-work', label: 'Field work', speciesIds: ['bird'] },
    ])
    if (!entry) throw new Error('Missing fixture')
    expect(matchesBiodexCatalogue(entry, normalizeBiodexSearch(' Cheveche '), 'field-work')).toBe(true)
    expect(matchesBiodexCatalogue(entry, normalizeBiodexSearch('superciliaris'), '')).toBe(true)
    expect(matchesBiodexCatalogue(entry, '', 'unavailable')).toBe(false)
    expect(matchesBiodexCatalogue(entry, 'oak', 'field-work')).toBe(false)
  })
})
