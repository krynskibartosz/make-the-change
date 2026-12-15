import type { SpeciesContext } from '@/types/species'
import { acroporaNote, fieldLanguage, fieldLanguages } from './species-desktop-copy'

type Facts = { label:string; value:string }
type Source = readonly [string, string]
export type EcologyDetails = string | readonly string[]

export type SpeciesReading = {
  lead?: string; observe:string; ecology?:string; habitat:EcologyDetails; pressures:EcologyDetails
  facts:Facts[]; sources:readonly Source[]; sourceNote:string
}

const references = {
  hedgehog: [
    ['Mammal Society · Erinaceus europaeus', 'https://mammal.org.uk/british-mammals/european-hedgehog'],
    ['PTES · Erinaceus europaeus', 'https://ptes.org/get-informed/facts-figures/hedgehog/'],
    ['IUCN · 2024', 'https://iucn.org/press-release/202410/more-one-three-tree-species-worldwide-faces-extinction-iucn-red-list'],
  ],
  ladybird: [
    ['INRAE · Coccinella septempunctata', 'https://encyclopedie-pucerons.hub.inrae.fr/fiche-especes/predateurs-insectes/coleoptera-coccinellidae/coccinella-septempunctata'],
    ['UK Beetle Recording · Coccinella septempunctata', 'https://coleoptera.org.uk/species/coccinella-septempunctata'],
  ],
  acropora: [
    ['Corals of the World', 'https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/acropora-muricata/'],
    ['WoRMS', 'https://www.marinespecies.org/aphia.php?p=taxlist&tName=Acropora+muricata'],
    ['NOAA', 'https://www.noaa.gov/education/resource-collections/marine-life/coral-reef-ecosystems'],
  ],
} as const

const notes = {
  fr: {
    facts:'Repères', diet:'Alimentation', size:'Taille', weight:'Poids', mass:'Poids adulte', range:'Répartition', status:'Statut mondial',
    limit:'Ces références décrivent l’espèce en général ; elles ne confirment pas sa présence sur un site Lisiaro.',
    empty:'Le milieu de cette espèce n’est pas encore documenté dans cette fiche.',
    hedgehog:['Un mammifère nocturne au dos hérissé de piquants.', 'Le dos est couvert de piquants, tandis que le museau et le ventre portent des poils. Il est surtout actif la nuit.', 'Il cherche sa nourriture au sol. Des haies et des jardins reliés lui permettent de circuler tout en restant à couvert.', 'Haies, lisières, jardins et parcs', ['Perte et fragmentation des habitats', 'collisions routières', 'pesticides'], 'Surtout des invertébrés : coléoptères, vers de terre et chenilles', 'Europe occidentale et centrale', 'Quasi menacé · UICN, 2024'],
    ladybird:['Un petit coléoptère prédateur de pucerons.', 'Le dos arrondi est orange à rouge, avec sept points noirs. Une tache se trouve à cheval sur les deux élytres.', 'Les larves comme les adultes consomment des pucerons. On peut les chercher sur des plantes basses ou dans les jardins.', 'Végétation basse, prairies et jardins', 'Principalement des pucerons'],
  },
  en: {
    facts:'Key facts', diet:'Diet', size:'Length', weight:'Weight', mass:'Adult weight', range:'Range', status:'Global status',
    limit:'These sources describe the species in general, not its presence at a Lisiaro project site.',
    empty:'The habitat of this species is not yet documented in this profile.',
    hedgehog:['A nocturnal mammal with a spiny back.', 'The back is covered in spines; the muzzle and underside have fur. It is mainly active at night.', 'It forages on the ground. Connected hedgerows and gardens let it travel while staying under cover.', 'Hedgerows, woodland edges, gardens and parks', ['Habitat loss and fragmentation', 'road collisions', 'pesticides'], 'Mostly invertebrates: beetles, earthworms and caterpillars', 'Western and central Europe', 'Near Threatened · IUCN, 2024'],
    ladybird:['A small beetle that preys on aphids.', 'The rounded back is orange to red with seven black spots, one shared by the two wing cases.', 'Both larvae and adults feed on aphids. Look for them in low vegetation and gardens.', 'Low vegetation, meadows and gardens', 'Mainly aphids'],
  },
  nl: {
    facts:'Kenmerken', diet:'Voeding', size:'Lengte', weight:'Gewicht', mass:'Gewicht volwassen dier', range:'Verspreiding', status:'Wereldwijde status',
    limit:'Deze bronnen beschrijven de soort in het algemeen en bevestigen geen aanwezigheid op een Lisiaro-projectlocatie.',
    empty:'Het leefgebied van deze soort is nog niet beschreven in deze fiche.',
    hedgehog:['Een nachtzoogdier met stekels op de rug.', 'De rug heeft stekels, terwijl de snuit en buik behaard zijn. De egel is vooral ’s nachts actief.', 'Hij zoekt zijn voedsel op de grond. Via verbonden hagen en tuinen kan hij zich beschut verplaatsen.', 'Hagen, bosranden, tuinen en parken', ['Verlies en versnippering van leefgebied', 'verkeer', 'pesticiden'], 'Vooral ongewervelden: kevers, regenwormen en rupsen', 'West- en Midden-Europa', 'Bijna bedreigd · IUCN, 2024'],
    ladybird:['Een kleine kever die bladluizen eet.', 'De ronde rug is oranje tot rood met zeven zwarte stippen, waarvan één op beide dekschilden ligt.', 'Zowel larven als volwassen dieren eten bladluizen. Je vindt ze in lage planten en in tuinen.', 'Lage begroeiing, weiden en tuinen', 'Vooral bladluizen'],
  },
} as const

export function speciesReadingLabels(locale:string) { return notes[fieldLanguage(locale)] }

export function getSpeciesReading(species: SpeciesContext, locale: string): SpeciesReading {
  const language = fieldLanguage(locale), t=fieldLanguages[language], c=notes[language]
  const taxon = species.scientific_name?.trim().toLowerCase()
  const fact = (label:string,value:string):Facts => ({label,value})
  if (taxon==='erinaceus europaeus') {
    const [lead,observe,ecology,habitat,pressures,diet,range,status]=c.hedgehog
    return { lead,observe,ecology,habitat,pressures, facts:[fact(c.diet,diet),fact(c.range,range),fact(c.size,'15–30 cm'),fact(c.mass,'450–1 500 g'),fact(c.status,status)],sources:references.hedgehog,sourceNote:c.limit }
  }
  if (taxon==='coccinella septempunctata') {
    const [lead,observe,ecology,habitat,diet]=c.ladybird
    return { lead,observe,ecology,habitat,pressures:'',facts:[fact(c.diet,diet),fact(c.size,'5–8 mm')],sources:references.ladybird,sourceNote:c.limit }
  }
  const coral=acroporaNote(taxon ?? null,locale)
  if (coral) return { lead:coral.intro,observe:coral.compare,ecology:coral.ecology,habitat:coral.habitat,pressures:'',facts:[fact(t.group,coral.group),fact(t.nutrition,coral.nutrition)],sources:references.acropora,sourceNote:coral.sourceNote }
  return {
    observe:species.description_default?.trim() || species.scientific_name,
    habitat:(species.habitat ?? []).filter(h=>h && !h.includes('(Z')),
    pressures:(species.threats ?? []).filter(Boolean),
    facts:[[c.diet,species.diet],[c.size,species.size],[c.weight,species.weight]].flatMap(([label,value])=>value?.trim()?[fact(label ?? '',value)]:[]),
    sources:[],sourceNote:t.noSources,
  }
}
