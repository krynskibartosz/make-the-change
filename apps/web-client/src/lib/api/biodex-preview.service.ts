import { getSpeciesContextList } from '@/lib/api/species-context.service'
import { getBiodexPortrait } from '@/lib/images/biodex-portrait'
import { toTransparentDioramaImageUrl } from '@/lib/images/diorama-image-url'

type BiodexPreviewSpecies = {
  id: string
  name: string
  image: string
  rarity: 'Commun' | 'Rare' | 'Légendaire'
  isUnlocked: boolean
}

type BiodexPreviewData = {
  unlockedSpecies: BiodexPreviewSpecies[]
  lockedSpecies: BiodexPreviewSpecies[]
  unlockedCount: number
  totalCount: number
}

type BiodexPreviewOptions = {
  unlockedLimit?: number
  lockedLimit?: number
  allowFallback?: boolean
}

type FallbackSpecies = {
  id: string
  name_default: string
  conservation_status: string
  isUnlocked: boolean
  image_url?: string
}

const DEFAULT_SPECIES_IMAGE = '/images/dioramas/transparent/abeille-noire.png' // Image générique de fallback

const FALLBACK_SPECIES: FallbackSpecies[] = [
  {
    id: 'species-chouette-effraie',
    name_default: 'Chouette Effraie',
    conservation_status: 'LC',
    isUnlocked: true,
    image_url: '/images/dioramas/transparent/chouette-cheveche.png',
  },
  {
    id: 'species-abeille-mellifere',
    name_default: 'Abeille mellifère',
    conservation_status: 'NT',
    isUnlocked: false,
    image_url: '/images/dioramas/transparent/abeilles-pollinisatrices.png',
  },
  {
    id: 'species-abeille-noire',
    name_default: 'Abeille Noire',
    conservation_status: 'VU',
    isUnlocked: false,
    image_url: '/images/dioramas/transparent/eucalyptus.png',
  },
  {
    id: 'species-coccinelle-7-points',
    name_default: 'Coccinelle à 7 points',
    conservation_status: 'LC',
    isUnlocked: false,
    image_url: '/images/dioramas/transparent/coccinelle.png',
  },
  {
    id: 'species-grenouille-rousse',
    name_default: 'Grenouille Rousse',
    conservation_status: 'NT',
    isUnlocked: false,
    image_url: '/images/dioramas/transparent/grenouille-tomate.png',
  },
  {
    id: 'species-heron-cendre',
    name_default: 'Héron Cendré',
    conservation_status: 'LC',
    isUnlocked: false,
    image_url: '/images/dioramas/transparent/martin-chasseur-pygmee.png',
  },
  {
    id: 'species-lavande-vraie',
    name_default: 'Lavande vraie',
    conservation_status: 'LC',
    isUnlocked: false,
    image_url: '/images/dioramas/transparent/olivier.png',
  },
  {
    id: 'species-lynx-boreal',
    name_default: 'Lynx Boréal',
    conservation_status: 'EN',
    isUnlocked: false,
    image_url: '/images/dioramas/transparent/herisson-europeen.png',
  },
]

function getRarityLabel(status: string | null | undefined): BiodexPreviewSpecies['rarity'] {
  const normalized = status?.toUpperCase()
  if (normalized === 'EN' || normalized === 'CR' || normalized === 'EW' || normalized === 'EX') {
    return 'Légendaire'
  }
  if (normalized === 'VU' || normalized === 'NT') {
    return 'Rare'
  }
  return 'Commun'
}

function sortByUnlockAndName<T extends { name_default: string; isUnlocked: boolean }>(
  list: T[],
): T[] {
  return [...list].sort((a, b) => {
    if (a.isUnlocked && !b.isUnlocked) return -1
    if (!a.isUnlocked && b.isUnlocked) return 1
    return a.name_default.localeCompare(b.name_default, 'fr')
  })
}

export async function getBiodexPreviewData(
  options: BiodexPreviewOptions = {},
): Promise<BiodexPreviewData> {
  const { unlockedLimit = 2, lockedLimit = 2, allowFallback = true } = options

  const speciesFromApi = await getSpeciesContextList()

  const normalizedSpecies =
    speciesFromApi.length > 0
      ? speciesFromApi.map((species) => ({
          id: species.id,
          name_default: species.name_default,
          conservation_status: species.conservation_status,
          image_url: getBiodexPortrait(species.id, species.scientific_name)?.thumbnail ?? toTransparentDioramaImageUrl(species.image_url),
          isUnlocked: Boolean(species.user_status?.isUnlocked),
        }))
      : allowFallback
        ? FALLBACK_SPECIES.map((species) => ({
            ...species,
            image_url: getBiodexPortrait(species.id)?.thumbnail ?? toTransparentDioramaImageUrl(species.image_url ?? null),
          }))
        : []

  const sorted = sortByUnlockAndName(normalizedSpecies)

  const mapped: BiodexPreviewSpecies[] = sorted.map((species) => ({
    id: species.id,
    name: species.name_default,
    image: species.image_url || DEFAULT_SPECIES_IMAGE,
    rarity: getRarityLabel(species.conservation_status),
    isUnlocked: species.isUnlocked,
  }))

  const unlockedSpecies = mapped.filter((species) => species.isUnlocked)
  const lockedSpecies = mapped.filter((species) => !species.isUnlocked)

  return {
    unlockedSpecies: unlockedSpecies.slice(0, unlockedLimit),
    lockedSpecies: lockedSpecies.slice(0, lockedLimit),
    unlockedCount: unlockedSpecies.length,
    totalCount: mapped.length,
  }
}
