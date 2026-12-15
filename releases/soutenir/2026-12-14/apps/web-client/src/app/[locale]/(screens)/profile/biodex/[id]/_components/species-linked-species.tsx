'use client'
import { useLocale } from 'next-intl'
import { getBiodexPortrait } from '@/lib/images/biodex-portrait'
import { Link } from '@/i18n/navigation'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import { sanitizeImageUrl } from '@/lib/image-url'
import type { LinkedProject } from './species-linked-projects'



interface SpeciesLinkedSpeciesProps {
  linkedProjects: LinkedProject[]
  desktop?: boolean
  currentSpeciesId: string
}

export function SpeciesLinkedSpecies({
  linkedProjects,
  currentSpeciesId, desktop = false,
}: SpeciesLinkedSpeciesProps) {
  const locale = useLocale()
  const label = desktop
    ? (locale === 'en' ? 'Other species linked to these projects' : locale === 'nl' ? 'Andere soorten bij deze projecten' : 'Autres espèces liées à ces projets')
    : 'Dans le même écosystème'
  const seen = new Set<string>()
  const otherSpecies = linkedProjects
    .flatMap((p) => p.species ?? [])
    .filter((s) => {
      if (s.id === currentSpeciesId || seen.has(s.id)) return false
      seen.add(s.id)
      return true
    })

  if (otherSpecies.length === 0) return null

  return (
    <section aria-label={label} className='mx-5' data-species-related-rail='species'>
      <p className='mb-3 text-[11px] font-black uppercase tracking-[0.16em] text-white/35'>
        {label}
      </p>
      <ul className='flex gap-3 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden m-0 list-none'>
        {otherSpecies.map((sp) => {
          const portrait = getBiodexPortrait(sp.id)
          const imageUrl = portrait?.thumbnail ?? sanitizeImageUrl(sp.icon)
          return (
            <li key={sp.id} className='w-[80px] shrink-0'>
              <Link
                href={`/profile/biodex/${encodeURIComponent(sp.id)}`}
                prefetch={false}
                className='group block rounded-xl transition-colors hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-lime-400'
              >
                <div data-mtc-species-plate className='aspect-square overflow-hidden rounded-xl bg-white/[0.04]'>
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      {...(!portrait ? photoSrcSet(imageUrl, 'small') : {})}
                      alt=''
                      className='h-full w-full object-cover'
                      loading='lazy'
                      decoding='async'
                    />
                  ) : (
                    <div className='h-full w-full' aria-hidden='true' />
                  )}
                </div>
                <p className='mt-1.5 line-clamp-2 text-center text-[11px] font-semibold leading-snug text-white/70 group-hover:text-white group-focus-visible:text-white'>
                  {sp.name}
                </p>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
