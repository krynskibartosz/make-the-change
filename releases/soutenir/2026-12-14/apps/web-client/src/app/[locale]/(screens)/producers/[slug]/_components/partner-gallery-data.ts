type Locale = 'fr' | 'en' | 'nl'
type StoryAsset = { id: string; url: string; type: string; sourceUrl?: string }
const pilot = {
  'ilanga-nature': {
    publisher: 'Ilanga Nature',
    photos: [
      { id: 'story-2', file: 'portrait-apiculteur-fort-dauphin.webp', source: 'https://www.ilanga-nature.com/notre-histoire', label: { fr: 'Un apiculteur au travail à Fort-Dauphin', en: 'A beekeeper at work in Fort-Dauphin', nl: 'Een imker aan het werk in Fort-Dauphin' } },
      { id: 'story-3', file: 'miellerie-manakara-exterieur.webp', source: 'https://www.ilanga-nature.com/en/des-mielleries-a-madagascar', label: { fr: 'Une équipe au travail dans la miellerie de Manakara', en: 'A team at work in the Manakara honey processing facility', nl: 'Een team aan het werk in de honingwerkplaats van Manakara' } },
      { id: 'story-5', file: 'ecole-apiculture-fort-dauphin.webp', source: 'https://www.ilanga-nature.com/nos-valeurs', label: { fr: 'L’école de formation apicole à Fort-Dauphin', en: 'The beekeeping school in Fort-Dauphin', nl: 'De imkerschool in Fort-Dauphin' } },
    ],
    directory: '/images/producteurs/illanga-nature/media/',
  },
  'habeebee-belgique': {
    publisher: 'Habeebee',
    photos: [
      { id: 'story-1', file: 'story-1-habeebeeculture-formation.webp', source: 'https://habeebee.be/pages/formation-apiculteur-bruxelles', label: { fr: 'Une initiation à l’apiculture', en: 'An introduction to beekeeping', nl: 'Een kennismaking met imkeren' } },
      { id: 'story-3', file: 'story-3-ruche.jpg', source: 'https://habeebee.be/pages/formation-apiculteur-bruxelles', label: { fr: 'Un rayon de cire couvert d’abeilles', en: 'A wax comb covered with bees', nl: 'Een wasraat vol bijen' } },
      { id: 'story-5', file: 'story-5-tedy-fabrication.jpg', source: 'https://habeebee.be/pages/savonnerie-artisanale-bruxelles-cire-abeille', label: { fr: 'Tedy découpe des savons dans l’atelier', en: 'Tedy cuts bars of soap in the workshop', nl: 'Tedy snijdt zeep in het atelier' } },
    ],
    directory: '/images/producteurs/habeebee/media/',
  },
} as const

export type PartnerGalleryPhoto = { src: string; label: string; source: string; publisher: string }

export function partnerGalleryPhotos(slug: string | null, assets: readonly StoryAsset[] | undefined, locale: string): PartnerGalleryPhoto[] {
  const partner = slug === 'ilanga-nature' || slug === 'habeebee-belgique' ? pilot[slug] : undefined
  if (!partner || !assets) return []
  const language: Locale = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const photos: PartnerGalleryPhoto[] = []
  for (const photo of partner.photos) {
    const src = partner.directory + photo.file
    // Require the exact photo and publication used in the partner record. Do not reclassify replacements.
    if (assets.some(asset => asset.id === photo.id && asset.url === src && asset.type === 'field_photo' && asset.sourceUrl === photo.source))
      photos.push({ src, label: photo.label[language], source: photo.source, publisher: partner.publisher })
  }
  return photos.length >= 2 ? photos : []
}
