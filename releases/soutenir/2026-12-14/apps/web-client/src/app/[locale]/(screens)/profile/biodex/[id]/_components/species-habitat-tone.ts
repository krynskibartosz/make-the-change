import type { SpeciesContext } from '@/types/species'

type HabitatTone = 'marine' | 'woodland' | 'meadow'
const habitatPatterns = {
  marine: /\b(?:recif\w*|corallien\w*|marins?|marines?|oceans?|lagons?|reefs?|seagrass)\b/,
  woodland: /\b(?:foret\w*|forest\w*|bois\w*|haies?|bocages?|hedgerows?|woodlands?)\b/,
  meadow: /\b(?:prairies?|jardins?|vergers?|meadows?|gardens?|orchards?)\b/,
} satisfies Record<HabitatTone, RegExp>

/** Decorative only. Use the first unambiguous documented habitat, never the cover or species name. */
export function getSpeciesHabitatTone(
  species: Pick<SpeciesContext, 'habitat'>,
): HabitatTone | undefined {
  for (const habitat of species.habitat ?? []) {
    const normalized = habitat.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()
    const matches = (Object.keys(habitatPatterns) as HabitatTone[])
      .filter((tone) => habitatPatterns[tone].test(normalized))
    if (matches.length === 1) return matches[0]
  }
  return undefined
}
