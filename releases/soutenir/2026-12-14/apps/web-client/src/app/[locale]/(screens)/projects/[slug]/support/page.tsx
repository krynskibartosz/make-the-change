import { stripeTestPaymentHrefForSoutenir } from '@/app/[locale]/(site)/revue-stripe/payment-link'
import { ProjectCompleted } from '@/components/lisiaro/project-completed'
import { notFound, redirect } from 'next/navigation'
import { getLocale } from 'next-intl/server'
import { ProducerSupportPresentation } from '@/app/[locale]/(screens)/projects/[slug]/support/_components/producer-support-presentation'
import { getPublicProjectBySlug } from '@/app/[locale]/(screens)/projects/[slug]/project-detail-data'
import { getSpeciesForProject } from '@/app/[locale]/(screens)/projects/_api/project-species.service'
import { getUser } from '@/app/[locale]/(auth)/_features/auth-guards'
import { getLocalizedContent } from '@/lib/utils'
import { isSupportType, toOptionalString } from '@/app/[locale]/(screens)/projects/[slug]/_utils/project-type-guards'

const toOptionalAmount = (value: string | string[] | undefined): number | undefined => {
  if (typeof value !== 'string') {
    return undefined
  }

  const parsed = Number(value)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined
}

interface SupportPageProps {
  params: Promise<{
    slug: string
  }>
  searchParams: Promise<{
    source?: string | string[]
    amount?: string | string[]
    tier?: string | string[]
  }>
}

export default async function SupportPage({ params, searchParams }: SupportPageProps) {
  const { slug } = await params
  const query = await searchParams
  const locale = await getLocale()

  const project = await getPublicProjectBySlug(slug)

  if (project?.support_closed_at) return <ProjectCompleted date={project.support_closed_at} slug={slug} showLink />

  if (!project) notFound()
  if (!isSupportType(project.type)) redirect('/' + locale + '/projects/' + encodeURIComponent(project.slug))

  const [projectSpecies, user] = await Promise.all([
    getSpeciesForProject(project.slug, project.id),
    getUser(),
  ])

  return (
    <ProducerSupportPresentation
      isMockProject={project.is_mock === true}
      project={{
        id: project.id,
        slug: project.slug,
        name: getLocalizedContent(project.name_i18n, locale, project.name_default),
        type: project.type,
        coverImage: project.hero_image_url,
        currentFunding: project.current_funding,
        targetBudget: project.target_budget,
        expectedImpact: project.expected_impact,
        supportRewardTiers: project.support_reward_tiers,
      }}
      presentation="page"
      fixedStripeTestHref={stripeTestPaymentHrefForSoutenir(process.env)}
      isAuthenticated={user !== null}
      initialAmount={toOptionalAmount(query.amount)}
      initialTierId={toOptionalString(query.tier)}
      discoveredSpeciesId={projectSpecies[0]?.id ?? null}
      species={projectSpecies ?? undefined}
    />
  )
}
