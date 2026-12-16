import { isSupportProjectMediaEnabled } from '@/lib/media/project-media-roles'
import { overlayLisiaroBenefitList } from '@/lib/lisiaro/lisiaro-content-overlay'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import {
  filterAdvantagesByProducerSlug,
  getMockAdvantages,
} from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'
import { getCachedPublicProducerBySlug } from './producer-detail-data'
import { ProducerDetails } from './producer-details'

interface ProducerDetailPageProps {
  params: Promise<{ slug: string; locale: string }>
  searchParams: Promise<{ projet?: string | string[] }>
}

export async function generateMetadata({ params }: ProducerDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const producer = await getCachedPublicProducerBySlug(slug)

  if (!producer) {
    return {}
  }

  const heroImage = producer.images[0]

  return {
    title: producer.name_default,
    description: producer.description_default.slice(0, 160),
    openGraph: {
      title: producer.name_default,
      description: producer.description_default.slice(0, 160),
      images: heroImage ? [{ url: heroImage }] : undefined,
    },
  }
}

export default async function ProducerDetailPage({ params, searchParams }: ProducerDetailPageProps) {
  const [{ slug }, { projet }] = await Promise.all([params, searchParams])

  const producer = await getCachedPublicProducerBySlug(slug)
  if (!producer) {
    notFound()
  }
  const origin = typeof projet === 'string' && /^[a-z0-9-]{1,120}$/.test(projet)
    ? producer.projects.find(project => project.slug === projet)
    : undefined
  const desktopPartnerContext = origin?.slug && origin.name_default
    ? { project: { slug: origin.slug, title: origin.name_default } }
    : {}
  const supportMobileChapters = process.env.MTC_LISIARO_PREVIEW === '1' && process.env.MTC_APP_SURFACE === 'support'
  const producerAdvantages = filterAdvantagesByProducerSlug(await overlayLisiaroBenefitList(getMockAdvantages()), producer.slug)

  return (
    <FullScreenSlideModal
      desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'projects' : undefined}
      desktopCanonical
      desktopPartnerContext={desktopPartnerContext}
      title={producer.name_default}
      fallbackHref={supportMobileChapters && origin?.slug ? `/projects/${encodeURIComponent(origin.slug)}` : "/producers"}
      preferFallbackHref={supportMobileChapters}
      headerMode="dynamic"
      detailHeaderThumbnail={isSupportProjectMediaEnabled() && producer.visualAssets?.logo?.startsWith('/images/producteurs/')
        ? { src: producer.visualAssets.logo, kind: 'partner' } : undefined}
      contentClassName="overflow-y-auto"
    >
      <ProducerDetails producer={producer} producerAdvantages={producerAdvantages} enablePhotoGallery={supportMobileChapters} enableMobileChapters={supportMobileChapters} />
    </FullScreenSlideModal>
  )
}
