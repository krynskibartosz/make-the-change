export type CatalogueTranslations = Partial<Record<'en' | 'nl', Partial<Record<'title' | 'summary', string>>>>
type CatalogueCopy = { title: string; summary: string; translations?: CatalogueTranslations }

export function readCatalogueTranslations(value: unknown): CatalogueTranslations {
  if (!value || typeof value !== 'object') return {}
  const result: CatalogueTranslations = {}
  for (const locale of ['en', 'nl'] as const) {
    const raw = (value as Record<string, unknown>)[locale]
    if (!raw || typeof raw !== 'object') continue
    const copy: Partial<Record<'title' | 'summary', string>> = {}
    for (const [field, min, max] of [['title', 2, 120], ['summary', 5, 2000]] as const) {
      const fieldValue = (raw as Record<string, unknown>)[field]
      if (typeof fieldValue !== 'string') continue
      const trimmed = fieldValue.trim()
      if (trimmed.length >= min && trimmed.length <= max) copy[field] = trimmed
    }
    if (Object.keys(copy).length) result[locale] = copy
  }
  return result
}
export function localizeCatalogueCopy(item: CatalogueCopy, locale: string) {
  const match = locale === 'en' || locale === 'nl' ? item.translations?.[locale] : undefined
  return { title: match?.title ?? item.title, summary: match?.summary ?? item.summary }
}
export function localizedCatalogueFields(copy: CatalogueCopy, field: 'title' | 'summary') {
  const result: Record<string, string> = { fr: copy[field] }
  for (const lang of ['en','nl'] as const) {
    const value = copy.translations?.[lang]?.[field]
    if (value) result[lang] = value
  }
  return result
}
