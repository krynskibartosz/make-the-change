const labels = {
  fr: { nav: 'Dans cette fiche', intro: 'En bref', practices: 'Repères', projects: 'Projets', products: 'Produits' },
  en: { nav: 'On this page', intro: 'Overview', practices: 'Practices', projects: 'Projects', products: 'Products' },
  nl: { nav: 'Op deze pagina', intro: 'Over', practices: 'Werkwijze', projects: 'Projecten', products: 'Producten' },
} as const

export function producerMobileCopy(locale: string) {
  return labels[locale === 'en' || locale === 'nl' ? locale : 'fr']
}

export function mobileProducerChapters(locale: string, totalChapters: number, available: {
  practices: boolean; projects: boolean; products: boolean
}) {
  const copy = producerMobileCopy(locale)
  const chapters: { id: string; label: string }[] = [{ id: 'producer-overview', label: copy.intro }]
  if (available.practices) chapters.push({ id: 'producer-practices', label: copy.practices })
  if (available.projects) chapters.push({ id: 'producer-projects', label: copy.projects })
  if (available.products) chapters.push({ id: 'producer-products', label: copy.products })
  // Match the existing content order, not the project's tab order.
  return totalChapters >= 4 && chapters.length >= 3 ? chapters : []
}
