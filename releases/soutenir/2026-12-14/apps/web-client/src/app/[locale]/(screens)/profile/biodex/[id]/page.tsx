import { isSupportProjectMediaEnabled } from '@/lib/media/project-media-roles'
import { getBiodexPortrait } from '@/lib/images/biodex-portrait'
import { getLocale } from 'next-intl/server'
import { publishedLisiaroItem } from '@/lib/lisiaro/lisiaro-data'
import { PublishedEditorialDetails } from '@/components/lisiaro/published-editorial-details'
import { overlayLisiaroContent } from '@/lib/lisiaro/lisiaro-content-overlay'
import { getSpeciesContext } from '@/lib/api/species-context.service'
import { getProjects } from '@/app/[locale]/(tabs)/projects/_features/get-projects'
import {
  getCachedPublicProducerBySlug,
  type PublicProducer,
} from '@/app/[locale]/(screens)/producers/[slug]/producer-detail-data'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import detailStyles from './_components/species-editorial.module.css'
import { SpeciesDetailClient } from './_components/species-detail-client'
import type { SpeciesLinkedProducerData } from './_components/species-linked-products'
import type { SpeciesLinkedPartnerData } from './_components/species-linked-partners'

export default async function SpeciesPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const locale=await getLocale()
  const published=locale==='fr'?await publishedLisiaroItem('species',id):null
  const [species, allProjects] = await Promise.all([
    getSpeciesContext(id).then(value => overlayLisiaroContent('species', id, value)),
    getProjects(),
  ])

  const linkedProjects = allProjects.filter((p) =>
    species?.associated_projects?.some((ap) => ap.slug === p.slug),
  )

  const producerSlugs = (species?.associated_producers ?? [])
    .map((p) => p.slug)
    .filter((s): s is string => Boolean(s))
  const fetchedProducers = await Promise.all(
    producerSlugs.map((slug) => getCachedPublicProducerBySlug(slug)),
  )
  const linkedProducers: SpeciesLinkedProducerData[] = fetchedProducers
    .filter((p): p is PublicProducer => p !== null)
    .map((p) => ({
      producerSlug: p.slug ?? '',
      producerName: p.name_default,
      products: p.products.slice(0, 4).map((prod) => ({
        id: prod.id,
        slug: prod.slug,
        name_default: prod.name_default,
        image_url: prod.image_url,
      })),
    }))
    .filter((p) => p.producerSlug && p.products.length > 0)

  const linkedPartners: SpeciesLinkedPartnerData[] = fetchedProducers
    .filter((p): p is PublicProducer => p !== null)
    .map((p) => {
      const assoc = species?.associated_producers?.find((ap) => ap.slug === p.slug)
      return {
        slug: p.slug ?? '',
        name: p.name_default,
        tagline: p.tagline ?? null,
        addressCity: p.address_city,
        addressCountryCode: p.address_country_code,
        projectsCount: assoc?.projectsCount ?? p.projects.length,
        relationship: assoc?.relationship ?? null,
        imageUrl: p.visualAssets?.logo ?? p.images[0] ?? null,
      }
    })
    .filter((p) => p.slug)

  if (!species) {
    return (
      <FullScreenSlideModal fallbackHref='/profile/biodex' headerMode='back'>
        <div className='flex h-full items-center justify-center'>
          <p className='text-white/50'>Espèce non trouvée</p>
        </div>
      </FullScreenSlideModal>
    )
  }

  const editorial = process.env.MTC_LISIARO_PREVIEW === '1'
  const thumbnail = isSupportProjectMediaEnabled() && !species.studio_portrait
    ? getBiodexPortrait(species.id, species.scientific_name)?.thumbnail : undefined

  return (
    <FullScreenSlideModal
      title={species.name_default} desktopSection={editorial ? 'profile' : undefined} desktopCanonical
      fallbackHref='/profile/biodex'
      headerMode='dynamic'
      detailHeaderThumbnail={thumbnail ? { src: thumbnail, kind: 'species' } : undefined}
      contentClassName='overflow-y-auto'
    >
      <div data-lz-species-fiche className={`mx-auto w-full max-w-5xl px-3 pt-3 sm:px-5 lg:px-8 lg:pt-6 ${detailStyles.mobileFrame} ${editorial ? detailStyles.frame : ''}`}>
        <SpeciesDetailClient
          species={species}
          editorial={editorial}
          linkedProjects={linkedProjects}
          linkedProducers={linkedProducers}
          linkedPartners={linkedPartners}
        />
        <PublishedEditorialDetails kind='species' fields={published?.editorial} locale={locale} />
      </div>
    </FullScreenSlideModal>
  )
}
