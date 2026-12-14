import { ContentPending } from '@/components/lisiaro/loading-states'
import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { getLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { TabScreen } from '@/app/[locale]/(tabs)/_components/tab-screen'
import { getProjects } from '@/app/[locale]/(tabs)/projects/_features/get-projects'
import { getProjectImpactDisplay } from '@/app/[locale]/(tabs)/projects/_features/project-map-data'
import { isMockDataSource } from '@/lib/mock/data-source'
import { MOCK_PROJECT_CORAL_SLUG } from '@/lib/mock/mock-ids'
import { getMockSupports } from '@/lib/mock/mock-member-data'
import { getCurrentMockImpactCreditsBalance } from '@/lib/mock/mock-member-data-server'
import { getCurrentViewer } from '@/lib/mock/mock-session-server'
import { supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'
import { getSupportPilotProfile } from '@/lib/support-pilot/session'
import { getLatestProjectUpdate } from '@/lib/mock/mock-project-updates'
import { AccueilTab, type AccueilProjectCard, type SupportedProjectCard } from './_features/adventure-tab'
import { AdventureTabHeader } from './_features/adventure-tab-header'
import { ExpeditionHome } from './_features/expedition-home'

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: process.env.MTC_LISIARO_PREVIEW === '1' ? 'Accueil' : 'Accueil | Make the Change',
  }
}

export default async function AccueilPage() {
  await connection()

  const currentViewer = isMockDataSource ? await getCurrentViewer() : null
  const viewerId = currentViewer?.viewerId ?? null
  const faction = currentViewer?.faction ?? null

  const [projects, impactPoints, locale, verifiedAccount] = await Promise.all([
    getProjects({ status: 'active' }),
    viewerId ? getCurrentMockImpactCreditsBalance(viewerId, faction) : Promise.resolve(0),
    getLocale(),
    supportVerifiedAccountEnabled && process.env.MTC_LISIARO_PREVIEW === '1' && process.env.MTC_APP_SURFACE !== 'learn' ? getSupportPilotProfile() : null,
  ])

  const flagship = process.env.MTC_LISIARO_PREVIEW === '1' && isMockDataSource
    ? projects.find(project => project.slug === MOCK_PROJECT_CORAL_SLUG)
    : undefined
  const language = flagship ? locale : 'fr'
  const story = language === 'en'
    ? { kicker: 'Field journal', title: 'A reef worth bringing back', link: 'Open the field story' }
    : language === 'nl'
      ? { kicker: 'Veldnotities', title: 'Een rif dat herstel verdient', link: 'Lees de veldnotitie' }
      : { kicker: 'Carnet de terrain', title: 'Un récif à faire revivre', link: 'Ouvrir le carnet de terrain' }

  const supports = viewerId ? getMockSupports(viewerId) : []
  const supportedSlugs = new Set(supports.map((s) => s.project.slug))

  const supportedCards: SupportedProjectCard[] = supports.map((support) => {
    const matched = projects.find((p) => p.slug === support.project.slug)
    const latestUpdate = getLatestProjectUpdate(support.project.slug)
    return {
      id: support.id,
      name: support.project.name_default,
      slug: support.project.slug,
      imageUrl: support.project.cover_image_url,
      fundingProgress: Math.min(Math.max(matched?.funding_progress ?? 0, 0), 100),
      amountSupported: support.amount_eur_equivalent,
      supportedAt: support.created_at,
      href: `/projects/${support.project.slug}`,
      latestUpdate: latestUpdate
        ? {
            title: latestUpdate.title,
            postedAt: latestUpdate.postedAt,
          }
        : null,
    }
  })

  const candidateProject =
    projects.find(
      (project) =>
        project.featured &&
        project.status === 'active' &&
        project.slug &&
        !supportedSlugs.has(project.slug),
    ) ??
    projects.find(
      (project) => project.status === 'active' && project.slug && !supportedSlugs.has(project.slug),
    ) ??
    projects[0] ??
    null

  const recommendedProjectImpact = candidateProject
    ? getProjectImpactDisplay(candidateProject)
    : null

  const recommendedProject: AccueilProjectCard | null =
    candidateProject && recommendedProjectImpact
      ? {
          name: candidateProject.name_default ?? 'Projet biodiversite',
          description:
            candidateProject.description_default ??
            'Un projet concret pour proteger le vivant.',
          href: candidateProject.slug ? `/projects/${candidateProject.slug}` : '/projects',
          location:
            [candidateProject.address_city, candidateProject.address_country_code]
              .filter(Boolean)
              .join(', ') || 'Terrain partenaire',
          imageUrl: candidateProject.hero_image_url,
          fundingProgress: Math.min(Math.max(candidateProject.funding_progress ?? 0, 0), 100),
          typeLabel:
            candidateProject.type === 'donation' ? 'Action terrain' : 'Soutien producteur',
          impactValue: recommendedProjectImpact.value,
          impactLabel: recommendedProjectImpact.label,
        }
      : null

  const headline = projects.find((project) => project.slug === 'recifs-coraux-karimunjawa')
  const headlineProject: AccueilProjectCard | null = headline
    ? {
        name: headline.name_default ?? '',
        description: headline.description_default ?? '',
        href: '/projects/recifs-coraux-karimunjawa',
        location: locale === 'fr' ? 'Karimunjawa · Indonésie' : locale === 'nl' ? 'Karimunjawa · Indonesië' : 'Karimunjawa · Indonesia',
        imageUrl: headline.hero_image_url,
        fundingProgress: Math.min(Math.max(headline.funding_progress ?? 0, 0), 100),
        typeLabel: 'Action terrain',
        impactValue: 0,
        impactLabel: '',
      }
    : recommendedProject

  return (
    <TabScreen
      header={<AdventureTabHeader impactPoints={impactPoints} balanceKnown={viewerId !== null} locale={locale} verifiedAccount={Boolean(verifiedAccount)} />}
      className="bg-[#0B0F15]"
      contentClassName="scroll-pt-6"
    >
      <div className="relative w-full">
        {flagship && (
          <section aria-labelledby="lisiaro-feature-title" className="lisiaro-feature-entry">
            <div>
              <p>{story.kicker}</p>
              <h2 id="lisiaro-feature-title">{story.title}</h2>
            </div>
            <Link href={`/projects/${MOCK_PROJECT_CORAL_SLUG}`} prefetch={false}>
              {story.link}<ArrowUpRight size={17} aria-hidden />
            </Link>
          </section>
        )}
        <Suspense fallback={<ContentPending kind="home" locale={locale} />}>
          <ExpeditionHome
            locale={locale}
            headlineProject={headlineProject}
            recommendedProject={recommendedProject}
            supportedProjects={supportedCards}
            impactPoints={impactPoints}
            isDemo={isMockDataSource}
          />
          <AccueilTab
            displayName={currentViewer?.displayName ?? null}
            supportedProjects={supportedCards}
            recommendedProject={recommendedProject}
            impactPoints={impactPoints}
            isDemo={isMockDataSource}
            locale={locale}
          />
        </Suspense>
      </div>
    </TabScreen>
  )
}
