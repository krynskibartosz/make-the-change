type Editorial = {
  headline?: [string, string]
  location?: string
  regionNote?: string
  summary?: string
  use?: string
  projectHeading?: string
  illustration?: { src: string; alt: string; caption: string }
  steps?: { label: string; steps: string[] }
  partnerNote?: string
}

const editorials: Record<string, Editorial> = {
  'oliviers-sardaigne': {
    headline: ['Oliveraie', 'toscane.'],
    location: 'Sassari · Sardaigne · Italie',
    regionNote: 'Variétés toscanes, projet en Sardaigne.',
    summary: 'Des variétés toscanes cultivées à Sassari, avec des olives pressées sur place.',
    projectHeading: 'De l’arbre à la presse.',
    illustration: {
      src: '/images/lisiaro/carnet-v1/oliveraie-1000.webp',
      alt: 'Illustration de mains récoltant des olives avec un peigne.',
      caption: 'Illustration · Le geste de récolte',
    },
    steps: { label: 'Voir les trois étapes du projet', steps: ['Entretenir les oliviers.', 'Récolter et presser les olives.', 'Suivre le verger dans le temps.'] },
    partnerNote: 'Ilanga Nature est le partenaire indiqué pour ce projet. Son rôle précis auprès de l’oliveraie reste à documenter.',
  },
  'ruchers-apiculteurs-independants-antsirabe': {
    headline: ['Ruchers d’apiculteurs', 'indépendants.'],
    location: 'Antsirabe · Madagascar',
    summary: 'Du matériel pour les apiculteurs locaux, du suivi pour les colonies et des débouchés pour le miel.',
    use: 'L’équipement des apiculteurs, le suivi des colonies et la valorisation du miel.',
    projectHeading: 'Des ruches à la filière.',
    illustration: {
      src: '/images/lisiaro/carnet-v1/ruchers-1000.webp',
      alt: 'Illustration d’une personne en tenue d’apiculture qui soulève un cadre de ruche.',
      caption: 'Illustration · Un cadre de ruche',
    },
    steps: { label: 'Voir les trois étapes du projet', steps: ['Équiper les apiculteurs.', 'Observer l’état des colonies.', 'Collecter et valoriser le miel.'] },
  },
}

export function projectCarnetEditorial(slug: string, locale: string): Editorial | undefined {
  return locale === 'fr' ? editorials[slug] : undefined
}
