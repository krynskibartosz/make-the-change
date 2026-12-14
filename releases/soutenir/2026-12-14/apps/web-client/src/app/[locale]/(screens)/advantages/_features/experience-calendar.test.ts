import { describe, expect, it } from 'vitest'
import { buildExperienceCalendarUrl } from './experience-calendar'
import { getMockAdvantageById } from './mock-advantages'

describe('Ajouter la visite au calendrier', () => {
  it('utilise le créneau choisi en heure de Bruxelles', () => {
    const offer = getMockAdvantageById('experience-visite-habeebee')!
    const slot = offer.slots![0]!
    const url = new URL(buildExperienceCalendarUrl(slot, offer))
    expect(url.searchParams.get('dates')).toBe('20270116T090000Z/20270116T110000Z')
    expect(url.searchParams.get('stz')).toBe('Europe/Brussels')
    expect(url.searchParams.get('text')).toBe(offer.title)
    expect(url.searchParams.get('location')).toBe(offer.address)
  })
})
