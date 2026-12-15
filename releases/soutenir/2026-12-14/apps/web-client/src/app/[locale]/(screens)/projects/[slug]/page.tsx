import { stripeTestPaymentHrefForSoutenir } from '@/app/[locale]/(site)/revue-stripe/payment-link'
import { projectDetailHeaderThumbnail } from '@/lib/media/project-media-roles'
import { localizeCatalogueCopy } from '@/lib/lisiaro/localized-catalogue'
import { ProjectCheckoutOverlay } from '@/app/[locale]/(screens)/projects/[slug]/_components/project-checkout-overlay'
import { ProjectCompleted } from '@/components/lisiaro/project-completed'
import { lisiaroProjectSupportState } from '@/lib/lisiaro/lisiaro-data'
import { Suspense } from 'react'
import { catalogueLanguage, PublishedCatalogueFiche, PublishedProjectRelations } from '@/components/lisiaro/published-catalogue'
import { publishedLisiaroItem } from '@/lib/lisiaro/lisiaro-data'
import { overlayLisiaroBenefitList } from '@/lib/lisiaro/lisiaro-content-overlay'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { DARK_APP_MODAL_CLASSNAME } from '@/app/[locale]/@modal/_components/modal-content-presets'
import {
  filterAdvantagesByProducerSlug,
  getMockAdvantages,
} from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'
import { buildPublicAppUrl } from '@/lib/public-url'
import { getLocalizedContent } from '@/lib/utils'
import { getSpeciesForProject } from '../_api/project-species.service'
import { getPublicProjectBySlug, getRelatedProjectsByType } from './project-detail-data'
import { ProjectQuickView } from './project-quick-view'
import { LisiaroFieldNotes } from './_components/lisiaro-field-notes'
import { hasReefFieldStory } from './_components/reef-field-story'

interface ProjectDetailPageProps {
  params: Promise<{
    slug: string
    locale: string
  }>
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params
  const locale = await getLocale()
  const project = await getPublicProjectBySlug(slug)

  if (!project) {
    const item = await publishedLisiaroItem('project', slug)
    if (!item) return {}
    const {title,summary}=localizeCatalogueCopy(item,locale)
    return {title, description: summary, robots: { index: false, follow: false }}
  }

  if (hasReefFieldStory(project)) {
    return { title: getLocalizedContent(project.name_i18n, locale, project.name_default), robots: { index: false, follow: false } }
  }

  const localizedTitle = getLocalizedContent(project.name_i18n, locale, project.name_default)
  const defaultDesc = project.description_default || project.long_description_default || ''
  const localizedLongDesc = getLocalizedContent(
    project.long_description_i18n,
    locale,
    project.long_description_default || '',
  )
  const localizedDesc = getLocalizedContent(
    project.description_i18n,
    locale,
    localizedLongDesc || defaultDesc,
  )

  return {
    title: localizedTitle,
    description: localizedDesc,
    openGraph: {
      title: localizedTitle,
      description: localizedDesc || undefined,
      images: project.hero_image_url ? [project.hero_image_url] : [],
    },
  }
}

export default async function ProjectDetailPage({ params }: ProjectDetailPageProps) {
  const { slug, locale } = await params
  const project = await getPublicProjectBySlug(slug)

  if (!project) {
    const item = await publishedLisiaroItem('project', slug)
    if (!item) notFound()
    const lifecycle = await lisiaroProjectSupportState(slug)
    return <div className="contents" data-lz-published-project-fiche><PublishedCatalogueFiche item={item} locale={locale}>{lifecycle?.completedAt && <ProjectCompleted date={lifecycle.completedAt} slug={slug} />}<Suspense fallback={null}><LisiaroFieldNotes slug={slug} language={catalogueLanguage(locale)} /><PublishedProjectRelations slug={slug} locale={locale} /></Suspense></PublishedCatalogueFiche></div>
  }

  const [species, relatedProjects] = await Promise.all([
    getSpeciesForProject(project.slug, project.id),
    getRelatedProjectsByType({
      type: project.type,
      excludeProjectId: project.id,
      excludeProjectSlug: project.slug,
      limit: 3,
    }),
  ])

  const producerProducts = project.producer_products ?? null
  const producerAdvantages = filterAdvantagesByProducerSlug(
    await overlayLisiaroBenefitList(getMockAdvantages()),
    project.producer?.slug,
  )

  const localizedTitle = getLocalizedContent(project.name_i18n, locale, project.name_default)

  const coverImage =
    project.hero_image_url ||
    (Array.isArray(project.images) && project.images.length > 0 ? project.images[0] : null)
  const producerImage =
    project.producer?.visualAssets?.portrait ??
    (project.producer?.images &&
    Array.isArray(project.producer.images) &&
    project.producer.images.length > 0
      ? project.producer.images[0]
      : null)

  const defaultDesc = project.description_default || project.long_description_default || ''
  const localizedLongDesc = getLocalizedContent(
    project.long_description_i18n,
    locale,
    project.long_description_default || '',
  )
  const localizedDesc = getLocalizedContent(
    project.description_i18n,
    locale,
    localizedLongDesc || defaultDesc,
  )

  const producerName = project.producer
    ? getLocalizedContent(project.producer.name_i18n, locale, project.producer.name_default)
    : 'Make the Change'

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Project',
    name: localizedTitle,
    description: localizedDesc,
    image: coverImage ? [coverImage] : [],
    url: buildPublicAppUrl(`/projects/${project.slug}`),
    location:
      project.address_city || project.address_country_code
        ? {
            '@type': 'Place',
            address: {
              '@type': 'PostalAddress',
              addressLocality: project.address_city,
              addressCountry: project.address_country_code,
            },
          }
        : undefined,
    organizer: project.producer
      ? {
          '@type': 'Organization',
          name: producerName,
          url: project.producer.contact_website,
          image: producerImage,
        }
      : { '@type': 'Organization', name: 'Make the Change' },
    startDate: project.launch_date,
    endDate: project.maturity_date,
    funding: {
      '@type': 'MonetaryAmount',
      currency: 'EUR',
      value: project.target_budget,
    },
  }
  const structuredDataJson = JSON.stringify(structuredData).replace(/</g, '\\u003c')

  return (
    <>
      <FullScreenSlideModal
      desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'projects' : undefined}
      title={localizedTitle}
        fallbackHref="/projects"
        headerMode="dynamic"
        detailHeaderThumbnail={projectDetailHeaderThumbnail(project.slug, project.hero_image_url ?? project.images?.[0])}
        hideElevatedHeaderBorder
        asPage
        className={DARK_APP_MODAL_CLASSNAME}
      >
        {project.support_closed_at && <ProjectCompleted date={project.support_closed_at} slug={slug} />}
      <ProjectCheckoutOverlay
        fixedStripeTestHref={stripeTestPaymentHrefForSoutenir(process.env)}
        enabled={process.env.MTC_LISIARO_PREVIEW === '1' && !project.support_closed_at}
        checkout={{
          id: project.id,
          slug: project.slug,
          name: getLocalizedContent(project.name_i18n, locale, project.name_default),
          type: project.type,
          coverImage: project.hero_image_url,
          currentFunding: project.current_funding,
          targetBudget: project.target_budget,
          expectedImpact: project.expected_impact,
          supportRewardTiers: project.support_reward_tiers,
          donationOptions: project.donation_options,
        }}
        species={species ?? []}
        showReefFieldNote={hasReefFieldStory(project)}
      >
        <ProjectQuickView
          studioPublication={locale==='fr' ? await publishedLisiaroItem('project',slug) : undefined}
          project={project}
          species={species}
          producerProducts={producerProducts}
          producerAdvantages={producerAdvantages}
          relatedProjects={relatedProjects}
        />
      </ProjectCheckoutOverlay>

      </FullScreenSlideModal>
      {!hasReefFieldStory(project) && <script type="application/ld+json">{structuredDataJson}</script>}
    </>
  )
}
