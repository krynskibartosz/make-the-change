export type ProductPhotoTone = 'amber' | 'sage' | 'terracotta' | 'neutral'

/** Catalogue category IDs, never a guess from a title, an image, or a locale. */
export function getProductPhotoTone(categoryId: string | null | undefined): ProductPhotoTone {
  switch (categoryId) {
    case 'miels': return 'amber'
    case 'soins': return 'sage'
    case 'coffrets': return 'terracotta'
    default: return 'neutral'
  }
}
