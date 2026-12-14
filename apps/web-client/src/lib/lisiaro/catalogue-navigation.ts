import type { CatalogueItem } from './lisiaro-data'

export const catalogueKinds = ['project', 'product', 'benefit', 'species', 'category'] as const
export type CatalogueKind = typeof catalogueKinds[number]
export const isCatalogueKind = (value: string): value is CatalogueKind => catalogueKinds.some(kind => kind === value)

export const catalogueHref = ({ kind, slug }: Pick<CatalogueItem, 'kind' | 'slug'>) =>
  kind === 'project' ? `/projects/${slug}` : `/catalogue/${kind}/${slug}`

export const relatedCatalogueItems = (items: CatalogueItem[], project: string) =>
  items.filter(item => item.kind !== 'project' && item.projectSlug === project)
