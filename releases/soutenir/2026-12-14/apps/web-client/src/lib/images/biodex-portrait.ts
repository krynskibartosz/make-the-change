// One commissioned art series for the precise BioDex taxa, not field photography.
type PortraitEntry = readonly [taxon: string, file: string, width: number, indicative: boolean]

const PREFIX = '/images/biodex/portraits-v1'
const ENTRIES: Readonly<Record<string, PortraitEntry>> = {
  "species-abeille-noire": ["Apis mellifera unicolor", "01-apis-mellifera-unicolor", 1254, false],
  "species-coccinelle-7-points": ["Coccinella septempunctata", "02-coccinella-septempunctata", 1254, false],
  "species-olivier": ["Olea europaea", "03-olea-europaea", 627, false],
  "species-bourdon-terrestre": ["Bombus terrestris", "04-bombus-terrestris", 627, false],
  "species-osmie-rousse": ["Osmia bicornis", "05-osmia-bicornis", 627, false],
  "species-megachile": ["Megachile centuncularis", "06-megachile-centuncularis", 627, true],
  "species-syrphe-ceinture": ["Episyrphus balteatus", "07-episyrphus-balteatus", 627, false],
  "species-papillon-citron": ["Gonepteryx rhamni", "08-gonepteryx-rhamni", 627, false],
  "species-paon-du-jour": ["Aglais io", "09-aglais-io", 623, false],
  "species-herisson-europeen": ["Erinaceus europaeus", "10-erinaceus-europaeus", 623, false],
  "species-indri": ["Indri indri", "11-indri-indri", 623, false],
  "species-sifaka-diademe": ["Propithecus diadema", "12-propithecus-diadema", 623, false],
  "species-vari-noir-blanc": ["Varecia variegata", "13-varecia-variegata", 627, false],
  "species-cameleon-parson": ["Calumma parsonii", "14-calumma-parsonii", 627, false],
  "species-cameleon-panthere": ["Furcifer pardalis", "15-furcifer-pardalis", 627, false],
  "species-charancon-girafe": ["Trachelophorus giraffa", "16-trachelophorus-giraffa", 627, false],
  "species-grenouille-tomate": ["Dyscophus antongilii", "17-dyscophus-antongilii", 627, false],
  "species-martin-chasseur-pygme": ["Corythornis madagascariensis", "18-corythornis-madagascariensis", 627, false],
  "species-coua-bleu": ["Coua caerulea", "19-coua-caerulea", 627, false],
  "species-gecko-diurne": ["Phelsuma laticauda", "20-phelsuma-laticauda", 627, false],
  "species-chouette-cheveche": ["Athene superciliaris", "21-athene-superciliaris", 1254, true],
  "species-huppe-fascie": ["Upupa epops", "22-upupa-epops", 627, false],
  "species-acropora-corail-cerf": ["Acropora muricata", "23-acropora-muricata", 627, true],
  "species-poisson-clown": ["Amphiprion ocellaris", "24-amphiprion-ocellaris", 627, true],
  "species-demoiselle-bleue": ["Chrysiptera cyanea", "25-chrysiptera-cyanea", 627, false],
  "species-poisson-papillon": ["Chaetodon auriga", "26-chaetodon-auriga", 627, false],
  "species-hippocampe": ["Hippocampus bargibanti", "27-hippocampus-bargibanti", 627, false],
  "species-tortue-verte": ["Chelonia mydas", "28-chelonia-mydas", 1254, false],
  "species-liotrigona-bitika": ["Liotrigona bitika", "29-liotrigona-bitika", 1254, true],
  "species-apis-ligustica": ["Apis mellifera ligustica", "30-apis-mellifera-ligustica", 627, true],
}

export function getBiodexPortrait(id: string, scientificName?: string) {
  if (!Object.prototype.hasOwnProperty.call(ENTRIES, id)) return null
  const [taxon, file, width, indicative] = ENTRIES[id]!
  if (scientificName !== undefined && scientificName.trim().toLowerCase() !== taxon.toLowerCase()) return null
  return {
    portrait: `${PREFIX}/portraits/${file}.webp`,
    thumbnail: `${PREFIX}/vignettes/${file}.webp`,
    width, indicative,
  }
}

type BiodexPortrait = NonNullable<ReturnType<typeof getBiodexPortrait>>

const MID_WIDTH = 896

function cardStem(visual: BiodexPortrait) {
  return visual.portrait.replace('/portraits/', '/cards/').replace(/\.webp$/, '')
}

function portraitSources(visual: BiodexPortrait) {
  const stem = cardStem(visual)
  return [
    `${stem}-512.webp 512w`,
    ...(visual.width > MID_WIDTH ? [`${stem}-${MID_WIDTH}.webp ${MID_WIDTH}w`] : []),
    `${visual.portrait} ${visual.width}w`,
  ]
}

export function biodexCardSources(visual: BiodexPortrait, eager = false) {
  // Mobile has two columns separated by a 1.5rem gap and 1.5rem page padding on both sides.
  const fallback = '(min-width: 90rem) 225px, (min-width: 64rem) 23vw, (min-width: 48rem) 30vw, calc((100vw - 4.5rem) / 2)'
  return {
    srcSet: [`${visual.thumbnail} 192w`, `${cardStem(visual)}-384.webp 384w`, ...portraitSources(visual)].join(', '),
    sizes: eager ? fallback : `auto, ${fallback}`,
  }
}

export function biodexHeroSources(visual: BiodexPortrait) {
  return {
    srcSet: portraitSources(visual).join(', '),
    // The square portrait covers the taller of width and height in the mobile hero.
    sizes: '(min-width: 90rem) 640px, (min-width: 64rem) 48vw, (min-width: 52rem) 52vw, clamp(26.25rem, 104vw, 36rem)',
  }
}
