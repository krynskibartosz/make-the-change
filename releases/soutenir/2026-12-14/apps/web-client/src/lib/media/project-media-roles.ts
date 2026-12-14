const sassariRoot = '/images/lisiaro/media/sassari'

export const SASSARI_MEDIA = {
  slug: 'oliviers-sardaigne',
  oldIllustration: '/images/producteurs/illanga-nature/media/oliverai-toscane.png',
  small: `${sassariRoot}/couverture-400.webp`,
  discovery: `${sassariRoot}/couverture-700.webp`,
  large: `${sassariRoot}/couverture-1000.webp`,
  compact: `${sassariRoot}/rameau-112.webp`,
  field: `${sassariRoot}/verger-1440.webp`,
  oliveDetail: `${sassariRoot}/olives-sur-branche-1320.jpg`,
  publisher: 'Ilanga Nature',
  publication: 'https://www.ilanga-nature.com/une-oliveraie-et-un-moulin',
} as const

export type ProjectMediaRole = 'field' | 'illustration' | 'unspecified'
export type ProjectMediaNote = {
  role: ProjectMediaRole
  alt: string
  caption?: string
  publisher?: string
  source?: string
}

const translations = {
  fr: {
    orchard: 'Rangées de jeunes oliviers dans un verger',
    oliveDetail: 'Olives sur une branche',
    oliveDetailCredit: 'Olives sur une branche · image publiée par',
    source: 'Image publiée par',
    illustration: 'Illustration éditoriale',
    illustrationAlt: 'Illustration d’un olivier et de la récolte',
  },
  en: {
    orchard: 'Rows of young olive trees in an orchard',
    oliveDetail: 'Olives on a branch',
    oliveDetailCredit: 'Olives on a branch · image published by',
    source: 'Image published by',
    illustration: 'Editorial illustration',
    illustrationAlt: 'Illustration of an olive tree and the harvest',
  },
  nl: {
    orchard: 'Rijen jonge olijfbomen in een boomgaard',
    oliveDetail: 'Olijven aan een tak',
    oliveDetailCredit: 'Olijven aan een tak · beeld gepubliceerd door',
    source: 'Beeld gepubliceerd door',
    illustration: 'Redactionele illustratie',
    illustrationAlt: 'Illustratie van een olijfboom en de oogst',
  },
} as const

type MediaLocale = keyof typeof translations

type AdditionalProjectMedia = {
  slug: string
  legacy: readonly string[]
  discovery: string
  compact: string
  illustrationAlt: Record<MediaLocale, string>
  field?: {
    src: string
    publisher: string
    publication: string
    alt: Record<MediaLocale, string>
  }
}
function additionalProjectMedia(
  id: string, slug: string, legacy: readonly string[],
  illustrationAlt: AdditionalProjectMedia['illustrationAlt'],
  document?: Omit<NonNullable<AdditionalProjectMedia['field']>, 'src'>,
): AdditionalProjectMedia {
  const directory = `/images/lisiaro/media/${id}`
  return {
    slug, legacy, discovery: `${directory}/couverture-700.webp`, compact: `${directory}/repere-112.webp`,
    illustrationAlt,
    field: document ? {src: `${directory}/terrain-1320.webp`, ...document} : undefined,
  }
}

export const ANTSIRABE_MEDIA = additionalProjectMedia(
  'antsirabe', 'ruchers-apiculteurs-independants-antsirabe', ['/images/projects/antsirabe-ruchers-1.jpg'],
  {fr:'Illustration d’une main qui soulève un cadre de ruche',en:'Illustration of a hand lifting a hive frame',nl:'Illustratie van een hand die een bijenraam optilt'},
)

const additionalMedia: readonly AdditionalProjectMedia[] = [
  ANTSIRABE_MEDIA,
  additionalProjectMedia(
    'cilik', 'recifs-coraux-karimunjawa', ['/images/projects/coral-karimunjawa.png','/images/projects/coral-karimunjawa.jpg'],
    {fr:'Illustration de fragments de corail et d’une structure immergée',en:'Illustration of coral fragments and an underwater structure',nl:'Illustratie van koraalfragmenten en een onderwaterconstructie'},
  ),
  additionalProjectMedia(
    'manakara', 'miellerie-manakara-ilanga-nature', ['/images/projects/miellerie-manakara.png','/images/projects/miellerie-manakara.jpg'],
    {fr:'Illustration du filtrage du miel',en:'Illustration of honey being strained',nl:'Illustratie van het zeven van honing'},
    {publisher:'Ilanga Nature',publication:'https://www.ilanga-nature.com/des-mielleries-a-madagascar',
      alt:{fr:'Une équipe au travail à l’intérieur d’une miellerie',en:'A team working inside a honey processing facility',nl:'Een team aan het werk in een honingverwerkingsruimte'}},
  ),
  additionalProjectMedia(
    'mielleries-mobiles', 'mielleries-mobile-ilanga-nature', ['/images/projects/miellerie-mobile.png'],
    {fr:'Illustration d’un atelier mobile près des ruches',en:'Illustration of a mobile workshop beside beehives',nl:'Illustratie van een mobiele werkplaats bij bijenkasten'},
    {publisher:'Ilanga Nature',publication:'https://www.ilanga-nature.com/nos-mielleries-mobiles',
      alt:{fr:'Atelier mobile d’Ilanga Nature. Lieu de prise de vue non précisé.',en:'An Ilanga Nature mobile workshop. Photo location not specified.',nl:'Een mobiele werkplaats van Ilanga Nature. De fotolocatie is niet vermeld.'}},
  ),
  additionalProjectMedia(
    'habeebee', 'habeebee-belgique', [
      '/images/producteurs/habeebee/media/ruches-urbaine-pour-pollinistaeurs-locaux.webp',
      '/images/producteurs/habeebee/media/ruches-urbaine-pour-pollinistaeurs-locaux.png',
      '/images/projects/habeebee.png',
    ],
    {fr:'Illustration d’une ruche et de fleurs dans un jardin urbain',en:'Illustration of a hive with flowers in a city garden',nl:'Illustratie van een bijenkast en bloemen in een stadstuin'},
  ),
]

export function isSupportProjectMediaEnabled() {
  return process.env.MTC_LISIARO_PREVIEW === '1' && process.env.MTC_APP_SURFACE === 'support'
}

// Only exact legacy seed references qualify. Published Studio images are untouched.
export function projectDiscoveryImage<T extends string | null | undefined>(
  slug: string | null | undefined,
  image: T,
  enabled = isSupportProjectMediaEnabled(),
): T | string {
  if (!enabled || !image) return image
  if (slug === SASSARI_MEDIA.slug && image === SASSARI_MEDIA.oldIllustration) return SASSARI_MEDIA.discovery
  return additionalMedia.find((asset) => asset.slug === slug && asset.legacy.includes(image))?.discovery ?? image
}

export function projectHeroMedia(
  slug: string,
  incoming: string | undefined,
  media: readonly string[],
  locale: string,
  enabled = isSupportProjectMediaEnabled(),
) {
  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const copy = translations[language]
  if (enabled && slug === SASSARI_MEDIA.slug &&
    (incoming === SASSARI_MEDIA.oldIllustration || incoming === SASSARI_MEDIA.discovery)) {
    const notes: Record<string, ProjectMediaNote> = {
      [SASSARI_MEDIA.field]: {
        role: 'field',
        alt: copy.orchard,
        caption: copy.source,
        publisher: SASSARI_MEDIA.publisher,
        source: SASSARI_MEDIA.publication,
      },
      [SASSARI_MEDIA.oliveDetail]: {
        role: 'field',
        alt: copy.oliveDetail,
        caption: copy.oliveDetailCredit,
        publisher: SASSARI_MEDIA.publisher,
        source: SASSARI_MEDIA.publication,
      },
      [SASSARI_MEDIA.discovery]: {
        role: 'illustration',
        alt: copy.illustrationAlt,
        caption: copy.illustration,
      },
    }
    return {
      cover: SASSARI_MEDIA.field,
      fallback: SASSARI_MEDIA.discovery,
      compact: SASSARI_MEDIA.compact,
      embeddedCredit: true,
      media: [
        SASSARI_MEDIA.oliveDetail,
        ...media.filter((src) => ![SASSARI_MEDIA.oldIllustration, SASSARI_MEDIA.discovery, SASSARI_MEDIA.field, SASSARI_MEDIA.oliveDetail].some(duplicate => duplicate === src)),
      ],
      notes,
    }
  }
  const asset = enabled && incoming ? additionalMedia.find((entry) =>
    entry.slug === slug && (entry.legacy.includes(incoming) || entry.discovery === incoming)) : undefined
  const notes: Record<string, ProjectMediaNote> = {}
  if (asset) {
    notes[asset.discovery] = {role:'illustration',alt:asset.illustrationAlt[language],caption:copy.illustration}
    if (asset.field) notes[asset.field.src] = {role:'field',alt:asset.field.alt[language],caption:copy.source,publisher:asset.field.publisher,source:asset.field.publication}
    return {
      cover: asset.field?.src ?? asset.discovery,
      fallback: asset.field ? asset.discovery : undefined,
      compact: asset.compact,
      embeddedCredit: slug !== 'recifs-coraux-karimunjawa',
      media: media.filter((src) => !asset.legacy.includes(src) && src !== asset.discovery),
      notes,
    }
  }
  return { cover: incoming, fallback: undefined, compact: undefined, embeddedCredit: false, media: [...media], notes }
}

// Mark only an image already curated for the corresponding project, never a placeholder.
export function projectDetailHeaderThumbnail(slug: string, cover: string | null | undefined) {
  if (!isSupportProjectMediaEnabled()) return
  const src = slug === 'recifs-coraux-karimunjawa'
    ? '/images/lisiaro/media/cilik/repere-mobile.jpg'
    : slug === 'oliviers-sardaigne'
      ? '/images/lisiaro/media/sassari/repere-mobile.jpg'
      : projectHeroMedia(slug, cover ?? undefined, [], 'fr').compact
  return src ? { src, kind: 'project' as const } : undefined
}
