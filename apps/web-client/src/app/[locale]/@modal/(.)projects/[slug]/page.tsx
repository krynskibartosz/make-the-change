import { projectDetailHeaderThumbnail } from '@/lib/media/project-media-roles'
import { hasReefFieldStory } from '@/app/[locale]/(screens)/projects/[slug]/_components/reef-field-story'
import { ProjectCheckoutOverlay } from '@/app/[locale]/(screens)/projects/[slug]/_components/project-checkout-overlay'
import { ProjectCompleted } from '@/components/lisiaro/project-completed'
import { lisiaroProjectSupportState } from '@/lib/lisiaro/lisiaro-data'
import { Suspense } from 'react'
import { catalogueLanguage, PublishedCatalogueFiche, PublishedProjectRelations } from '@/components/lisiaro/published-catalogue'
import { publishedLisiaroItem } from '@/lib/lisiaro/lisiaro-data'
import { overlayLisiaroBenefitList } from '@/lib/lisiaro/lisiaro-content-overlay'
import { notFound } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { DARK_APP_MODAL_CLASSNAME } from '@/app/[locale]/@modal/_components/modal-content-presets'
import {
  filterAdvantagesByProducerSlug,
  getMockAdvantages,
} from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'
import { getProjectContext } from '@/app/[locale]/(screens)/projects/_api/project-context.service'
import { getSpeciesForProject } from '@/app/[locale]/(screens)/projects/_api/project-species.service'
import {
  getPublicProjectBySlug,
  getRelatedProjectsByType,
} from '@/app/[locale]/(screens)/projects/[slug]/project-detail-data'
import { ProjectQuickView } from '@/app/[locale]/(screens)/projects/[slug]/project-quick-view'
import { LisiaroFieldNotes } from '@/app/[locale]/(screens)/projects/[slug]/_components/lisiaro-field-notes'
import { getLocalizedContent } from '@/lib/utils'

interface InterceptedProjectPageProps {
  params: Promise<{
    locale: string
    slug: string
  }>
}

export default async function InterceptedProjectPage({ params }: InterceptedProjectPageProps) {
  const { slug } = await params
  const locale = await getLocale()
  const project = await getPublicProjectBySlug(slug)

  if (!project) {
    const item = await publishedLisiaroItem('project', slug)
    if (!item) notFound()
    const lifecycle = await lisiaroProjectSupportState(slug)
    return <FullScreenSlideModal title={item.title} desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'projects' : undefined} fallbackHref="/projects" headerMode="back"><PublishedCatalogueFiche item={item} locale={locale}>{lifecycle?.completedAt && <ProjectCompleted date={lifecycle.completedAt} slug={slug} />}<Suspense fallback={null}><LisiaroFieldNotes slug={slug} language={catalogueLanguage(locale)} /><PublishedProjectRelations slug={slug} locale={locale} /></Suspense></PublishedCatalogueFiche></FullScreenSlideModal>
  }

  const [projectContext, species, relatedProjects] = await Promise.all([
    project.is_mock ? null : getProjectContext(project.slug),
    getSpeciesForProject(project.slug, project.id),
    getRelatedProjectsByType({
      type: project.type,
      excludeProjectId: project.id,
      excludeProjectSlug: project.slug,
      limit: 3,
    }),
  ])

  const producerProducts = projectContext?.producer_products ?? project.producer_products ?? null
  const producerAdvantages = filterAdvantagesByProducerSlug(
    await overlayLisiaroBenefitList(getMockAdvantages()),
    project.producer?.slug,
  )

  return (
    <FullScreenSlideModal
      title={getLocalizedContent(project.name_i18n, locale, project.name_default)}
      fallbackHref="/projects"
      headerMode="dynamic"
        detailHeaderThumbnail={projectDetailHeaderThumbnail(project.slug, project.hero_image_url ?? project.images?.[0])}
      hideElevatedHeaderBorder desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'projects' : undefined}
      className={DARK_APP_MODAL_CLASSNAME}
    >
      {project.support_closed_at && <ProjectCompleted date={project.support_closed_at} slug={slug} />}
      <ProjectCheckoutOverlay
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
  )
}
