type ProjectSupportDetail = {
  actions: readonly (readonly [string, string])[]
  followUp: string
}

const details = {
  'habeebee-belgique': {
    fr: {
      actions: [
        ['Aménager les ruchers', 'Prévoir les ruches, les cadres et le matériel d’entretien en ville.'],
        ['Observer les colonies', 'Examiner les cadres et noter l’état des colonies au fil des visites.'],
        ['Faire découvrir le rucher', 'Expliquer comment les ruches sont entretenues et distinguer les abeilles des ruches des pollinisateurs sauvages.'],
      ],
      followUp: 'Les nouvelles du partenaire peuvent documenter les visites et les interventions au rucher. Le suivi des ruches ne mesure pas l’état des pollinisateurs sauvages.',
    },
    en: {
      actions: [
        ['Set up urban apiaries', 'Provide hives, frames and equipment for their upkeep in the city.'],
        ['Observe the colonies', 'Inspect the frames and record the condition of the colonies during visits.'],
        ['Introduce people to the apiary', 'Explain how hives are cared for and distinguish managed honeybees from wild pollinators.'],
      ],
      followUp: 'Updates from the partner can document visits and work at the apiary. Monitoring hives does not measure how wild pollinators are doing.',
    },
    nl: {
      actions: [
        ['Bijenstanden inrichten', 'Bijenkasten, ramen en onderhoudsmateriaal voor de bijenstand in de stad voorzien.'],
        ['Bijenvolken observeren', 'De ramen bekijken en tijdens bezoeken de toestand van de volken noteren.'],
        ['De bijenstand leren kennen', 'Uitleggen hoe bijenkasten onderhouden worden en beheerde honingbijen onderscheiden van wilde bestuivers.'],
      ],
      followUp: 'De partner kan in het nieuws verslag doen van bezoeken en werkzaamheden. De opvolging van bijenkasten vertelt niet hoe het met wilde bestuivers gaat.',
    },
  },
  'mielleries-mobile-ilanga-nature': {
    fr: {
      actions: [
        ['Rejoindre les ruchers', 'Aménager les véhicules pour rapprocher le matériel d’extraction des apiculteurs.'],
        ['Extraire et filtrer le miel', 'Prévoir les extracteurs, les filtres et le stockage avant le transport.'],
        ['Montrer les gestes sur place', 'Utiliser l’atelier mobile pour les démonstrations de récolte et de préparation du miel.'],
      ],
      followUp: 'Les nouvelles du partenaire peuvent préciser les lieux visités, les tournées et les formations organisées.',
    },
    en: {
      actions: [
        ['Reach the apiaries', 'Fit out vehicles to bring extraction equipment closer to beekeepers.'],
        ['Extract and filter honey', 'Provide extractors, filters and storage before transport.'],
        ['Demonstrate the work on site', 'Use the mobile workshop to demonstrate how honey is harvested and prepared.'],
      ],
      followUp: 'Updates from the partner can document the places visited, collection trips and training sessions.',
    },
    nl: {
      actions: [
        ['De bijenstanden bereiken', 'Voertuigen inrichten om het materiaal dichter bij de imkers te brengen.'],
        ['Honing slingeren en filteren', 'Honingslingers, filters en opslag vóór het vervoer voorzien.'],
        ['Het werk ter plaatse tonen', 'In het mobiele atelier laten zien hoe honing geoogst en verwerkt wordt.'],
      ],
      followUp: 'De partner kan verslag doen van bezochte plaatsen, inzamelrondes en opleidingen.',
    },
  },
  'miellerie-manakara-ilanga-nature': {
    fr: {
      actions: [
        ['Organiser la collecte', 'Aménager un point de réception pour les récoltes des apiculteurs partenaires.'],
        ['Préparer et contrôler le miel', 'Équiper la miellerie pour l’extraction, la filtration et les contrôles de qualité.'],
        ['Conditionner les récoltes', 'Prévoir la mise en pot et l’identification des lots avant leur distribution.'],
      ],
      followUp: 'Les nouvelles du partenaire peuvent préciser quels équipements ont été installés et si la collecte et le conditionnement ont commencé.',
    },
    en: {
      actions: [
        ['Organise collection', 'Set up a receiving point for harvests from partner beekeepers.'],
        ['Prepare and check honey', 'Equip the honey house for extraction, filtration and quality checks.'],
        ['Package the harvest', 'Provide for bottling and batch identification before distribution.'],
      ],
      followUp: 'Updates from the partner can show which equipment has been installed and whether collection and packaging have started.',
    },
    nl: {
      actions: [
        ['De inzameling organiseren', 'Een ontvangstpunt inrichten voor de oogst van aangesloten imkers.'],
        ['Honing verwerken en controleren', 'Het honingatelier uitrusten voor het slingeren, filteren en controleren van de kwaliteit.'],
        ['De oogst verpakken', 'Honing in potten doen en partijen identificeren vóór distributie.'],
      ],
      followUp: 'De partner kan melden welk materiaal werd geïnstalleerd en of de inzameling en verpakking zijn begonnen.',
    },
  },
} as const satisfies Record<string, Record<'fr' | 'en' | 'nl', ProjectSupportDetail>>

export function projectInlineSupport(slug: string, locale: string): ProjectSupportDetail | undefined {
  if (!Object.hasOwn(details, slug)) return undefined
  return details[slug as keyof typeof details][locale === 'en' || locale === 'nl' ? locale : 'fr']
}
