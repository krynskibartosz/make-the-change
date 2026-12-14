import { describe, expect, it } from 'vitest'
import { projectDiscoveryImage, projectHeroMedia, SASSARI_MEDIA } from './project-media-roles'

describe('Soutien project media roles', () => {
  const {slug, oldIllustration, discovery, field, compact} = SASSARI_MEDIA
  const studio = '/api/lisiaro/media/published-by-studio.webp'
  const video = '/images/test.mp4?version=2'

  it('replaces only the exact old Sassari seed in discovery', () => {
    expect(projectDiscoveryImage(slug, oldIllustration, true)).toBe(discovery)
    expect(projectDiscoveryImage('other', oldIllustration, true)).toBe(oldIllustration)
    expect(projectDiscoveryImage(slug, studio, true)).toBe(studio)
    expect(projectDiscoveryImage(slug, null, true)).toBeNull()
  })

  it('keeps discovery, document and compact art distinct, preserving unrelated gallery media', () => {
    const m = projectHeroMedia(slug, discovery, [oldIllustration, discovery, video], 'fr', true)
    expect([m.cover, m.fallback, m.compact]).toEqual([field, discovery, compact])
    expect(m.media).toEqual([video])
    expect(m.notes[field]).toMatchObject({role: 'field', publisher: 'Ilanga Nature', caption: 'Image publiée par'})
    expect(m.notes[discovery]).toMatchObject({role: 'illustration'})
  })

  it('does not reclassify Studio images or the Atlas seed as documentary', () => {
    let m = projectHeroMedia(slug, studio, [studio], 'en', true)
    expect(m.cover).toBe(studio)
    expect(m.notes).toEqual({})
    m = projectHeroMedia(slug, oldIllustration, [], 'nl', false)
    expect(m.cover).toBe(oldIllustration)
    expect(projectDiscoveryImage(slug, oldIllustration, false)).toBe(oldIllustration)
  })

  it('keeps Cilik and Antsirabe editorial when no exact field photo exists', () => {
    const known = '/images/projects/coral-karimunjawa.png'
    const reef = projectHeroMedia('recifs-coraux-karimunjawa', known, [known], 'nl', true)
    expect(reef.notes[reef.cover!]?.role).toBe('illustration')
    expect(reef.media).not.toContain(known)
    expect(projectHeroMedia('recifs-coraux-karimunjawa', studio, [studio], 'nl', true).notes).toEqual({})
    const shed = projectHeroMedia('ruchers-apiculteurs-independants-antsirabe', '/images/projects/antsirabe-ruchers-1.jpg', [], 'en', true)
    expect(shed.notes[shed.cover!]?.role).toBe('illustration')
    expect(shed.fallback).toBeUndefined()
  })

  it('uses the certified source as credit, not as the unnamed photographer', () => {
    const m = projectHeroMedia('miellerie-manakara-ilanga-nature', '/images/projects/miellerie-manakara.png', [], 'fr', true)
    expect(m.notes[m.cover!]).toMatchObject({role: 'field', publisher: 'Ilanga Nature', caption: 'Image publiée par'})
    expect(m.notes[m.fallback!]?.role).toBe('illustration')
    const mobile = projectHeroMedia('mielleries-mobile-ilanga-nature', '/images/projects/miellerie-mobile.png', [], 'en', true)
    expect(mobile.notes[mobile.cover!]?.alt).toContain('Photo location not specified')
  })
})
