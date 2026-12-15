'use client'

import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import { ArrowUpRight } from 'lucide-react'
import { biodexCardSources, getBiodexPortrait } from '@/lib/images/biodex-portrait'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import { isStudioPublicMedia } from '@/lib/media/studio-media'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { getSpeciesEmoji } from '@/lib/species-utils'
import type { BiodexCatalogueEntry } from './biodex-catalogue'

export function SpeciesCardEnhanced({
  species,
  imagePriority,
  relatedLabel,
}: {
  species: BiodexCatalogueEntry
  imagePriority?: 'high' | 'auto'
  relatedLabel?: string
}) {
  const studioMedia = isStudioPublicMedia(species.image_url)
  const visual = studioMedia ? null : getBiodexPortrait(species.id, species.scientific_name)
  const thumbnail = visual?.thumbnail ?? species.image_url

  return (
    <Link data-lz-pending-link=""
      href={`/profile/biodex/${species.id}`}
      prefetch={false}
      className="lz-biodex-card block w-full rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      <div className="lz-biodex-card-body flex flex-col items-center gap-2 transition-transform duration-150 active:scale-[0.97]">
        <div data-mtc-species-plate className="w-full aspect-square overflow-hidden rounded-2xl">
          {thumbnail ? (
            <img
              src={thumbnail}
              {...(visual
                ? biodexCardSources(visual, Boolean(imagePriority))
                : photoSrcSet(thumbnail, 'speciesCard'))}
              width={visual?.width}
              height={visual?.width}
              loading={imagePriority ? 'eager' : 'lazy'}
              fetchPriority={imagePriority}
              decoding="async"
              alt=""
              className={cn('h-full w-full transition-all duration-700', visual ? 'object-cover' : 'object-contain')}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center" aria-hidden="true">
              <span className="text-5xl">{getSpeciesEmoji(species.conservation_status, species.name_default)}</span>
            </div>
          )}
        </div>

        <div className="lz-biodex-card-caption">
          <h3 className="text-sm font-medium text-center leading-snug text-white/90">{species.name_default}</h3>
          {species.scientific_name && <p className="lz-biodex-desktop lz-biodex-latin">{species.scientific_name}</p>}
          {relatedLabel && <p className="lz-biodex-desktop lz-biodex-related">{relatedLabel}</p>}
          <ArrowUpRight size={14} className="lz-biodex-desktop lz-biodex-card-arrow" aria-hidden="true" />
        </div>
      </div><NavigationPending /></Link>
  )
}
