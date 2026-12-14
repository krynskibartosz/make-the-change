import { ILANGA_PATHS } from '@/lib/media/ilanga'
import { HABEEBEE_PATHS } from '@/lib/media/habeebee'

// These photos match the item and format recorded in the existing order snapshot.
// A name or SKU alone must never infer an image from the live catalogue.
// The 250 g eucalyptus and litchi snapshots have temporary BIO pack shots
// while their product references are non-certified, so they are not on this list.
const EXACT_ORDER_IMAGES = new Set<string>([
  ILANGA_PATHS.media.shopCollection3Miels,
  HABEEBEE_PATHS.media.shopBeeSurprised,
  HABEEBEE_PATHS.media.shopSavonDoux,
  HABEEBEE_PATHS.media.shopShampoingSolide,
])

export function historyOrderThumbnail(snapshotImage: unknown, itemCount: number): string | null {
  return itemCount === 1 && typeof snapshotImage === 'string' && EXACT_ORDER_IMAGES.has(snapshotImage)
    ? snapshotImage : null
}

export function historyProjectThumbnail(project: { slug: string | null; cover_image_url?: string | null } | null): string | null {
  const src = project?.cover_image_url
  // The cover must belong to the linked project record, not to an arbitrary user-supplied URL.
  return project?.slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) &&
    src && /^\/images\/(?:projects|producteurs)\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:webp|jpe?g|png)$/i.test(src)
    ? src : null
}
