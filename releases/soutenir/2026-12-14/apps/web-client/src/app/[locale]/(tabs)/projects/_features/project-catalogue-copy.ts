const actions: Record<string, readonly [string, string, string]> = {
  'recifs-coraux-karimunjawa': ['Fixer des fragments de corail et suivre leur évolution.', 'Attach coral fragments and monitor them over time.', 'Koraalfragmenten vastmaken en hun ontwikkeling volgen.'],
  'oliviers-sardaigne': ['Entretenir des oliviers de variétés toscanes, cultivés en Sardaigne.', 'Care for Tuscan varieties of olive trees grown in Sardinia.', 'Toscaanse olijfbomen verzorgen die op Sardinië worden geteeld.'],
  'ruchers-apiculteurs-independants-antsirabe': ['Équiper les apiculteurs et suivre les colonies.', 'Equip beekeepers and monitor their colonies.', 'Imkers uitrusten en hun bijenvolken opvolgen.'],
  'habeebee-belgique': ['Aménager des ruchers urbains et observer les colonies.', 'Set up urban apiaries and observe their colonies.', 'Stedelijke bijenstanden inrichten en bijenvolken observeren.'],
  'mielleries-mobile-ilanga-nature': ['Amener le matériel d’extraction du miel jusqu’aux ruchers.', 'Bring honey-extraction equipment to the apiaries.', 'Materiaal om honing te slingeren naar de bijenstanden brengen.'],
  'miellerie-manakara-ilanga-nature': ['Équiper la miellerie pour filtrer, contrôler et mettre en pot le miel.', 'Equip the honey house to filter, check and bottle honey.', 'Het honingatelier uitrusten om honing te filteren, controleren en verpakken.'],
}

export function projectCatalogueAction(slug: string, locale: string) {
  return actions[slug]?.[locale === 'en' ? 1 : locale === 'nl' ? 2 : 0]
}

const copy = {
  fr: { kicker:'Carnet de terrain', title:'Projets à soutenir', note:'Comparez les lieux, les équipes et ce que votre soutien pourrait financer.', map:'Voir la carte', results:(n:number)=>n === 1 ? '1 projet' : `${n} projets` },
  en: { kicker:'Field notebook', title:'Projects to support', note:'Compare places, teams and what your support could fund.', map:'View map', results:(n:number)=>n === 1 ? '1 project' : `${n} projects` },
  nl: { kicker:'Veldnotities', title:'Projecten om te steunen', note:'Vergelijk locaties, teams en wat je steun zou kunnen financieren.', map:'Bekijk de kaart', results:(n:number)=>n === 1 ? '1 project' : `${n} projecten` },
} as const

export const projectCatalogueCopy = (locale: string) => copy[locale === 'en' || locale === 'nl' ? locale : 'fr']
