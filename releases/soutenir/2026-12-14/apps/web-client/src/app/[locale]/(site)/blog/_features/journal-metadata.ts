const copy = {
  fr: {
    journal: { title: 'Carnets du vivant', description: 'Les récits et reportages de Lisiaro pour découvrir les projets de biodiversité, leurs habitats et les personnes qui en prennent soin.' },
    about: { title: 'À propos de Lisiaro', description: 'Découvrez l’histoire de Lisiaro, son équipe et sa façon de présenter les projets de biodiversité et le travail des partenaires.' },
    example: 'Récit d’exemple',
  },
  en: {
    journal: { title: 'Field Journal', description: 'Stories from Lisiaro about biodiversity projects, their habitats and the people who care for them.' },
    about: { title: 'About Lisiaro', description: 'Discover the story of Lisiaro, meet the team and see how it presents biodiversity projects and the work of its partners.' },
    example: 'Example story',
  },
  nl: {
    journal: { title: 'Veldjournaal', description: 'Verhalen van Lisiaro over biodiversiteitsprojecten, leefgebieden en de mensen die ervoor zorgen.' },
    about: { title: 'Over Lisiaro', description: 'Ontdek het verhaal van Lisiaro, maak kennis met het team en zie hoe het biodiversiteitsprojecten en het werk van partners in beeld brengt.' },
    example: 'Voorbeeldverhaal',
  },
} as const

const localizedCopy = (locale: string) => copy[locale === 'en' || locale === 'nl' ? locale : 'fr']

export const lisiaroEditorialMetadata = (page: 'journal' | 'about', locale: string) =>
  localizedCopy(locale)[page]

export function journalStoryMetadata(locale: string, title: string, description: string, example: boolean) {
  if (!example) return { title, description }
  const label = localizedCopy(locale).example
  return {
    title: `${label} : ${title}`,
    description: description ? `${label} : ${description}` : label,
  }
}
