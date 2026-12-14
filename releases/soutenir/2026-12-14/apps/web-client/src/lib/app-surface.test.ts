import { describe, expect, it } from 'vitest'
import { getSurfaceRedirect } from './app-surface'

describe('entrées Soutenir et Learn', () => {
  it.each(['/fr/learn', '/fr/learn/courses/abc', '/fr/academy/a/b', '/fr/kinnu-v2'])(
    'sort %s du parcours Soutenir',
    (path) => expect(getSurfaceRedirect(path, 'support')).toBe('/fr/projects'),
  )

  it.each(['/fr/projects/some-project', '/fr/advantages', '/fr/profile/biodex/abc'])(
    'préserve %s dans Soutenir',
    (path) => expect(getSurfaceRedirect(path, 'support')).toBeNull(),
  )

  it.each(['/fr/kinnu', '/fr/kinnu-v2', '/fr/lab/atlas-prototype', '/fr/ecosysteme/lab/interactions'])(
    'garde le prototype %s accessible dans Learn uniquement',
    (path) => {
      expect(getSurfaceRedirect(path, 'learn')).toBeNull()
      expect(getSurfaceRedirect(path, 'support')).toBe('/fr/projects')
    },
  )

  it('sort les anciennes étapes de choix de camp du parcours client', () => {
    expect(getSurfaceRedirect('/fr/onboarding/step-2', 'support')).toBe('/fr/projects')
    expect(getSurfaceRedirect('/en/onboarding/step-5', 'support')).toBe('/en/projects')
    expect(getSurfaceRedirect('/fr/onboarding/step-0', 'support')).toBeNull()
  })

  it('redirige les anciens liens de factions sans impasse', () => {
    expect(getSurfaceRedirect('/fr/collectif', 'support')).toBe('/fr/accueil')
    expect(getSurfaceRedirect('/fr/impact/sanctuary/neutral', 'support')).toBe('/fr/accueil')
    expect(getSurfaceRedirect('/fr/ecosysteme', 'support')).toBe('/fr/accueil')
    expect(getSurfaceRedirect('/en/ecosysteme/factions', 'support')).toBe('/en/accueil')
    expect(getSurfaceRedirect('/nl/ecosysteme/lab/interactions', 'learn')).toBeNull()
  })

  it('conserve la langue et ouvre Learn depuis une autre entrée', () => {
    expect(getSurfaceRedirect('/en', 'learn')).toBe('/en/learn')
    expect(getSurfaceRedirect('/nl/projects', 'learn')).toBe('/nl/learn')
  })

  it('conserve la leçon et son détail dans Learn', () => {
    expect(getSurfaceRedirect('/fr/academy/alphabet-originel/le-pouvoir-du-soleil', 'learn')).toBeNull()
    expect(getSurfaceRedirect('/fr/learn/courses/academy-le-pouvoir-du-soleil', 'learn')).toBeNull()
  })
})
