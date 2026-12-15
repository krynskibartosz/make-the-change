export type ProjectEditorial = {
  kind: 'olive' | 'reef'
  title: string
  locale: string
  image?: string
}

const copy = {
  fr: {
    controls: { title: 'Comprendre ce projet', expand: 'Agrandir le panneau', more: 'Lire le détail', collapse: 'Revenir au résumé', close: 'Fermer', field: 'Sur le terrain', limits: 'Ce que ces informations permettent de dire' },
    olive: {
      lead: 'En Sardaigne, des producteurs cultivent des oliviers de variétés toscanes. Ils pressent les olives sur place, au moulin du domaine.',
      factLabel: '10 000 oliviers',
      fact: 'C’est la taille de l’exploitation, pas un nombre d’arbres accompagnés par Lisiaro.',
      steps: [['Cultiver le verger', 'Le domaine cultive notamment du Leccino, du Frantoio et du Leccio del Corno.'], ['Récolter les olives', 'Les fruits sont récoltés avant d’être amenés au moulin.'], ['Presser sur place', 'Le moulin du domaine permet de presser les olives après la récolte.']],
      limits: 'La fiche décrit l’exploitation. Elle ne permet pas de déduire le nombre d’arbres soutenus ni un résultat écologique mesuré.',
    },
    reef: {
      lead: 'À Cilik, Trilogy Ocean Restoration documente ses actions de restauration du récif et l’observation des fragments de corail.',
      factLabel: 'Suivi de terrain',
      fact: 'Une action documentée ne suffit pas à chiffrer le rétablissement du récif.',
      steps: [['Installer les fragments', 'Des fragments de corail sont implantés sur des structures sous-marines.'], ['Revenir observer', 'L’équipe revient sur les sites pour suivre les fragments. Les sorties dépendent des conditions en mer.']],
      limits: 'Les nouvelles rendent compte des observations disponibles. Elles ne garantissent pas la survie des coraux et ne quantifient pas un résultat global.',
    },
  },
  en: {
    controls: { title: 'Understand this project', expand: 'Expand panel', more: 'Read more', collapse: 'Back to summary', close: 'Close', field: 'In the field', limits: 'What this information can tell us' },
    olive: {
      lead: 'In Sardinia, growers cultivate Tuscan olive varieties. They press their olives on site at the estate mill.',
      factLabel: '10,000 olive trees',
      fact: 'This is the size of the estate, not the number of trees supported by Lisiaro.',
      steps: [['Tend the grove', 'The estate grows varieties including Leccino, Frantoio and Leccio del Corno.'], ['Harvest the olives', 'The olives are picked and taken to the mill.'], ['Press on site', 'The estate mill allows olives to be pressed after harvest.']],
      limits: 'This page describes the estate. It does not show how many trees were supported or any measured ecological outcome.',
    },
    reef: {
      lead: 'At Cilik, Trilogy Ocean Restoration documents its reef restoration work and observations of coral fragments.',
      factLabel: 'Field monitoring',
      fact: 'A documented action alone does not quantify reef recovery.',
      steps: [['Place the fragments', 'Coral fragments are attached to underwater structures.'], ['Return to observe', 'The team revisits the sites to track the fragments. Trips depend on sea conditions.']],
      limits: 'Field updates report the observations available. They do not guarantee coral survival or quantify the overall outcome.',
    },
  },
  nl: {
    controls: { title: 'Dit project begrijpen', expand: 'Paneel vergroten', more: 'Lees de details', collapse: 'Terug naar de samenvatting', close: 'Sluiten', field: 'Op het terrein', limits: 'Wat deze informatie ons kan vertellen' },
    olive: {
      lead: 'Op Sardinië telen producenten Toscaanse olijfrassen. Ze persen de olijven ter plaatse in de molen van het domein.',
      factLabel: '10.000 olijfbomen',
      fact: 'Dit is de omvang van het domein, niet het aantal bomen dat Lisiaro ondersteunt.',
      steps: [['De boomgaard verzorgen', 'Het domein teelt onder meer Leccino, Frantoio en Leccio del Corno.'], ['De olijven oogsten', 'Na de oogst worden de olijven naar de molen gebracht.'], ['Ter plaatse persen', 'In de molen van het domein worden de olijven na de oogst geperst.']],
      limits: 'Deze fiche beschrijft het domein. Ze toont niet hoeveel bomen steun kregen of welk ecologisch resultaat is gemeten.',
    },
    reef: {
      lead: 'Bij Cilik documenteert Trilogy Ocean Restoration het rifherstel en de waarnemingen van koraalfragmenten.',
      factLabel: 'Opvolging op het terrein',
      fact: 'Uit één gedocumenteerde actie kun je niet afleiden in welke mate het rif herstelt.',
      steps: [['Fragmenten plaatsen', 'Koraalfragmenten worden aan onderwaterstructuren bevestigd.'], ['Terugkeren om te observeren', 'Het team volgt de fragmenten op dezelfde locaties op. De uitstappen hangen af van de omstandigheden op zee.']],
      limits: 'De veldnotities geven de beschikbare waarnemingen weer. Ze garanderen geen overleving van het koraal en geven geen cijfer voor het algemene resultaat.',
    },
  },
} as const

export function editorialSheetCopy(project: ProjectEditorial) {
  const language = copy[project.locale === 'en' || project.locale === 'nl' ? project.locale : 'fr']
  return { controls: language.controls, content: language[project.kind] }
}
