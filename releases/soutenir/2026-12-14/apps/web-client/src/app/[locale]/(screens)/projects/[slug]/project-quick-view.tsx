import { isContributionType, isSupportType } from './_utils/project-type-guards'
import { producerSupportTierCopy } from './_utils/producer-support-copy'
import { knownRewardImage } from '@/lib/media/product-media-role'
import { SupportRewardVisual, hasSupportRewardVisual } from '@/components/lisiaro/support-reward-visual'
import { projectHeroMedia } from '@/lib/media/project-media-roles'
import { PublishedEditorialDetails } from '@/components/lisiaro/published-editorial-details'
import type { CatalogueItem } from '@/lib/lisiaro/lisiaro-data'
import { Progress } from '@make-the-change/core/ui'
import {
  BadgeCheck,
  ChevronRight,
  Globe,
  MapPin,
  PackageCheck,
  Sprout,
} from 'lucide-react'
import Image from 'next/image'
import { getLocale, getTranslations } from 'next-intl/server'
import { Suspense, type ReactNode } from 'react'
import type { Advantage } from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'
import type {
  ProducerProduct,
  ProjectSpecies,
  SupportRewardTier,
} from '@/app/[locale]/(screens)/projects/_types/project'
import { getPathname, Link } from '@/i18n/navigation'
import { formatAmountNumber } from '@/lib/formatters'
import { sanitizeImageUrl } from '@/lib/image-url'
import { getCountryDisplayName, resolveCountryCode } from '@/lib/location'
import { HABEEBEE_PATHS } from '@/lib/media/habeebee'
import { ILANGA_PATHS } from '@/lib/media/ilanga'
import { TRILOGY_PATHS } from '@/lib/media/trilogy'
import { MOCK_PROJECT_ANTSIRABE_SLUG, MOCK_PRODUCER_HABEEBEE_SLUG, MOCK_PRODUCER_ILANGA_SLUG, MOCK_PRODUCER_TRILOGY_SLUG } from '@/lib/mock/mock-ids'
import { getLocalizedContent } from '@/lib/utils'
import { getEntityViewTransitionName } from '@/lib/view-transition'
import { projectCarnetEditorial } from './_components/project-carnet-editorial'
import { projectInlineSupport } from './_components/project-inline-support'
import { producerSupportPlan, ProjectProducerSupportPlan } from './_components/producer-support-plan'
import { type ProjectDetailTab, ProjectDetailTabs } from './_components/project-detail-tabs'
import { catalogueLanguage, PublishedProjectRelations } from '@/components/lisiaro/published-catalogue'
import { LisiaroFieldNotes } from './_components/lisiaro-field-notes'
import { reefRestorationAnchor } from '@/lib/lisiaro/reef-restoration'
import { ReefFieldDiagram } from '@/components/lisiaro/reef-field-diagram'
import { hasReefFieldStory, reefFieldCopy, ReefFieldNotebook } from './_components/reef-field-story'
import { ProjectBiodexSheet } from './_components/quick-view/biodex-sheet'
import { ProjectBiodexBridge, selectProjectBiodexBridge } from './_components/project-biodex-bridge'
import { ProjectCountrySheet } from './_components/quick-view/country-sheet'
import { ProjectFundingSheet } from './_components/quick-view/funding-sheet'
import { ProjectQuickViewHero } from './_components/quick-view/hero'
import { DesktopProjectFaq, ProducerProfileLink, ProjectChapterHeading, projectFaqCopy } from './_components/project-chapters'
import { ProjectBudgetContext, ProjectObservationStatus } from './_components/project-budget-context'
import { ProjectPartnerAdvantagesSection } from './_components/shared/partner-advantages'
import { ProjectProducerProductsSection } from './_components/shared/producer-products'
import { SimilarProjectsCarousel } from './_components/shared/similar-projects-carousel'
import {
  getProjectGlowTone,
  makeProjectGlowRgba,
  type ProjectGlowTone,
} from './_utils/project-glow'
import type { PublicProject, RelatedProject } from './project-detail-data'

type ProjectQuickViewProps = {
  project: PublicProject
  species: ProjectSpecies[] | null
  producerProducts: ProducerProduct[] | null
  producerAdvantages: Advantage[]
  relatedProjects: RelatedProject[]
  studioPublication?: Pick<CatalogueItem,'title'|'summary'|'editorial'> | null
}

const PROGRESS_INDICATOR_CLASS: Record<ProjectGlowTone, string> = {
  yellow: 'bg-gradient-to-r from-amber-500/60 to-lime-400/50',
  blue: 'bg-gradient-to-r from-sky-500/60 to-teal-400/50',
  green: 'bg-gradient-to-r from-emerald-600/60 to-emerald-400/50',
}

const getWebsiteLabel = (url: string | null): string | null => {
  if (!url) return null
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function getSupportTierHref(projectSlug: string, tier?: SupportRewardTier): string {
  const params = new URLSearchParams({ source: 'quick_view' })
  if (tier) params.set('tier', tier.id)
  return `/projects/${projectSlug}/support?${params.toString()}`
}

function getDonationOptionHref(projectSlug: string, optionId: string): string {
  const params = new URLSearchParams({ source: 'quick_view', option: optionId })
  return `/projects/${projectSlug}/contribute?${params.toString()}`
}

function getSupportTierCtaLabel(tier: SupportRewardTier, locale: string): string {
  if (locale === 'en') return tier.rewardType === 'none' ? 'Choose this support' : 'Choose this reward'
  if (locale === 'nl') return tier.rewardType === 'none' ? 'Kies deze steun' : 'Kies deze tegenprestatie'
  if (tier.rewardType === 'none') return 'Choisir ce soutien'
  if (tier.title.toLowerCase().includes('box')) return 'Choisir la box'
  if (tier.title.toLowerCase().includes('pack')) return 'Choisir le pack'
  return 'Choisir cette contrepartie'
}

function getSupportTierBadgeLabel(tier: SupportRewardTier): string | null {
  if (tier.amount === 60 && tier.rewardType !== 'none') return 'Recommandé'
  return null
}

function getOverviewSummary(
  projectType: string | null | undefined,
  locationLabel: string | null,
  fallbackDescription: string,
): string {
  const type = projectType?.toLowerCase() ?? ''
  const place = locationLabel ? `à ${locationLabel}` : 'sur le terrain'

  if (type === 'beehive') {
    return `Ce projet accompagne des apiculteurs ${place} avec du suivi terrain, de l’équipement apicole et une meilleure valorisation du miel.`
  }

  if (type === 'orchard' || type === 'olive_tree') {
    return `Ce projet soutient des producteurs ${place} en renforçant les plantations, le suivi terrain et la valorisation de leur production.`
  }

  if (type === 'reef' || type === 'coral' || type === 'marine') {
    return `Ce projet finance une action terrain ${place}: restauration, suivi scientifique et preuve d’impact après contribution.`
  }

  return (
    fallbackDescription ||
    `Un projet terrain concret ${place}, avec suivi, preuve d’impact et mises à jour après soutien.`
  )
}

function getOverviewUseCases(
  projectType: string | null | undefined,
  isContributionProject: boolean,
): Array<{ icon: ReactNode; title: string; description: string }> {
  const type = projectType?.toLowerCase() ?? ''

  if (type === 'beehive') {
    return [
      {
        icon: <MapPin className="h-4 w-4" aria-hidden="true" />,
        title: 'Suivre les colonies',
        description: 'Financer l’observation terrain des ruches et de leur état sanitaire.',
      },
      {
        icon: <PackageCheck className="h-4 w-4" aria-hidden="true" />,
        title: 'Équiper les apiculteurs',
        description: 'Aider les producteurs à travailler avec du matériel plus fiable et adapté.',
      },
      {
        icon: <Sprout className="h-4 w-4" aria-hidden="true" />,
        title: 'Valoriser le miel',
        description: 'Mieux collecter, préparer et vendre le miel produit localement.',
      },
    ]
  }

  if (type === 'orchard' || type === 'olive_tree') {
    return [
      {
        icon: <Sprout className="h-4 w-4" aria-hidden="true" />,
        title: 'Entretenir les parcelles',
        description: 'Financer les soins, la plantation et le suivi des arbres dans le temps.',
      },
      {
        icon: <MapPin className="h-4 w-4" aria-hidden="true" />,
        title: 'Documenter le terrain',
        description: 'Recevoir des preuves simples sur les actions réalisées et leur avancée.',
      },
      {
        icon: <PackageCheck className="h-4 w-4" aria-hidden="true" />,
        title: 'Valoriser la production',
        description: 'Aider le producteur à mieux transformer et distribuer ses produits.',
      },
    ]
  }

  return [
    {
      icon: <MapPin className="h-4 w-4" aria-hidden="true" />,
      title: isContributionProject ? 'Financer l’action' : 'Soutenir le terrain',
      description: isContributionProject
        ? 'Votre contribution finance directement les étapes utiles du projet.'
        : 'Votre soutien aide le partenaire à avancer sur les actions prioritaires.',
    },
    {
      icon: <BadgeCheck className="h-4 w-4" aria-hidden="true" />,
      title: 'Rendre le suivi lisible',
      description: 'Les actualités et preuves terrain montrent ce qui se passe après le paiement.',
    },
    {
      icon: <Sprout className="h-4 w-4" aria-hidden="true" />,
      title: 'Mesurer l’impact',
      description: 'Les indicateurs résument les effets attendus et les progrès du projet.',
    },
  ]
}

function OverviewUseCaseRow({
  icon,
  title,
  description,
  accentColor,
}: {
  icon: ReactNode
  title: string
  description: string
  accentColor: string
}) {
  return (
    <div className="grid grid-cols-[36px_minmax(0,1fr)] gap-3 border-b border-white/[0.07] py-4 last:border-b-0">
      <div
        className="grid h-9 w-9 place-items-center rounded-full bg-white/[0.04]"
        style={{ color: accentColor }}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <h3 className="text-[15px] font-black leading-snug text-white">{title}</h3>
        <p className="mt-1 text-[13px] leading-relaxed text-white/50">{description}</p>
      </div>
    </div>
  )
}

function EditorialRewardRow({
  href,
  visual,
  visualLayout,
  eyebrow,
  title,
  description,
  amount,
  ctaLabel,
  meta,
  accentLine,
  badgeLabel,
}: {
  href: string
  visual?: ReactNode
  visualLayout?: 'photo' | 'illustration'
  eyebrow: string
  title: string
  description: string
  amount: string
  ctaLabel: string
  meta: ReactNode
  accentLine?: string | null
  badgeLabel?: string | null
}) {
  return (
    <Link
      href={href}
      data-project-reward-row
      data-project-reward-layout={visualLayout ?? 'text'}
      className={`group grid gap-4 border-b border-white/[0.08] px-4 py-5 transition-colors hover:bg-white/[0.025] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-lime-400/60 sm:items-center sm:px-5 ${visual ? 'grid-cols-[72px_minmax(0,1fr)] sm:grid-cols-[92px_minmax(0,1fr)_auto]' : 'grid-cols-1 sm:grid-cols-[minmax(0,1fr)_auto]'}`}
    >
      {visual ? <div data-project-reward-media>{visual}</div> : null}

      <div data-project-reward-copy className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            {eyebrow}
          </p>
          {badgeLabel ? (
            <span className="rounded-full bg-lime-300/12 px-2 py-0.5 text-[10px] font-black text-lime-300/85">
              {badgeLabel}
            </span>
          ) : null}
        </div>
        <div className="mt-1 flex items-baseline justify-between gap-3 sm:block">
          <h3 className="text-[17px] font-black leading-tight text-white">{title}</h3>
          <p className="shrink-0 text-[17px] font-black tabular-nums text-lime-300 sm:hidden">
            {amount}
          </p>
        </div>
        <p className="mt-1.5 text-[13px] leading-relaxed text-white/50">{description}</p>
        <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] font-bold text-white/36">
          {meta}
        </div>
        {accentLine ? (
          <p className="mt-2 text-[11px] font-black leading-snug text-amber-300/78">{accentLine}</p>
        ) : null}
      </div>

      <div data-project-reward-action className={`flex items-center justify-between border-t border-white/[0.06] pt-3 sm:col-span-1 sm:block sm:border-0 sm:pt-0 sm:text-right ${visual ? 'col-span-2' : 'col-span-1'}`}>
        <p className="hidden text-2xl font-black tabular-nums text-lime-300 sm:block">{amount}</p>
        <span className="inline-flex items-center gap-1 text-[12px] font-black text-white/50 transition-colors group-hover:text-white sm:mt-3">
          {ctaLabel}
          <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}

// Editorial summaries of the existing producer profiles, not project outcomes.
const producerEditorialProfiles: Readonly<Record<string, {
  logo: string
  photo: { src: string; width: number; height: number }
  summary: { fr: string; en: string; nl: string }
}>> = {
  [MOCK_PRODUCER_ILANGA_SLUG]: {
    logo: ILANGA_PATHS.identity.logoCompact,
    photo: { src: ILANGA_PATHS.media.portraitFamilleLaurent, width: 962, height: 641 },
    summary: {
      fr: 'Ilanga Nature accompagne des apiculteurs locaux à Madagascar, notamment par la formation et la mise à disposition de ruches.',
      en: 'Ilanga Nature supports local beekeepers in Madagascar, including through training and access to hives.',
      nl: 'Ilanga Nature ondersteunt lokale imkers in Madagaskar, onder meer met opleidingen en bijenkasten.',
    },
  },
  [MOCK_PRODUCER_HABEEBEE_SLUG]: {
    logo: HABEEBEE_PATHS.identity.logoForPp,
    photo: { src: HABEEBEE_PATHS.media.portrait, width: 1077, height: 1152 },
    summary: {
      fr: 'Habeebee développe des activités d’apiculture urbaine en Belgique.',
      en: 'Habeebee develops urban beekeeping activities in Belgium.',
      nl: 'Habeebee ontwikkelt activiteiten rond stadsimkerij in België.',
    },
  },
  [MOCK_PRODUCER_TRILOGY_SLUG]: {
    logo: TRILOGY_PATHS.identity.portrait,
    photo: { src: TRILOGY_PATHS.media.story1CoralDiver, width: 1080, height: 1920 },
    summary: {
      fr: 'Trilogy Ocean Restoration travaille à la restauration des récifs coralliens en Indonésie.',
      en: 'Trilogy Ocean Restoration works on restoring coral reefs in Indonesia.',
      nl: 'Trilogy Ocean Restoration werkt aan het herstel van koraalriffen in Indonesië.',
    },
  },
}

function resolveProducerPath(producer: { slug: string | null; id: string } | null): string | null {
  if (!producer) return null
  const identifier = producer.slug || producer.id
  return identifier ? `/producers/${identifier}` : null
}

function getSimilarProjectsTitleKey(
  type: string | null | undefined,
): 'detail.similar_ocean' | 'detail.similar_land' | 'detail.similar_pollinators' {
  const t = type?.toLowerCase() ?? ''
  if (t.includes('coral') || t.includes('reef') || t.includes('ocean')) {
    return 'detail.similar_ocean'
  }
  if (t.includes('orchard') || t.includes('olive') || t.includes('forest') || t.includes('tree')) {
    return 'detail.similar_land'
  }
  return 'detail.similar_pollinators'
}

export async function ProjectQuickView({
  project,
  species,
  producerProducts,
  producerAdvantages,
  relatedProjects,
  studioPublication,
}: ProjectQuickViewProps) {
  const [t, locale] = await Promise.all([getTranslations('projects'), getLocale()])

  const reef = hasReefFieldStory(project) ? reefFieldCopy(locale) : null
  const glowTone = getProjectGlowTone(project.type)
  const glowRgba = makeProjectGlowRgba(project.type)

  const currentFunding = project.current_funding || 0
  const targetBudget = project.target_budget || 0
  const fundingProgress =
    project.funding_progress ??
    (targetBudget > 0 ? Math.min((currentFunding / targetBudget) * 100, 100) : 0)

  const coverImage =
    sanitizeImageUrl(project.hero_image_url) ??
    (Array.isArray(project.images) && project.images.length > 0
      ? (sanitizeImageUrl(project.images[0]) ?? undefined)
      : undefined)

  const resolvedIso = project.address_country_code
    ? resolveCountryCode(project.address_country_code)
    : null
  const countryName = resolvedIso
    ? getCountryDisplayName(resolvedIso, locale)
    : (project.address_country_code ?? null)
  const projectLocationLabel =
    [project.address_city, countryName].filter(Boolean).join(' · ') || null
  const launchDateFormatted = project.launch_date
    ? new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
        new Date(project.launch_date),
      )
    : null

  const normalizedStatus = project.status?.toLowerCase() || null
  const supportAvailable = isSupportType(project.type) || (isContributionType(project.type) && Boolean(project.is_donation_project && project.donation_options?.length))
  const supportUnavailableLabel = locale === 'nl' ? 'Steun is niet beschikbaar voor dit project.' : locale === 'en' ? 'Support is not available for this project.' : 'Le soutien n’est pas disponible pour ce projet.'
  const isFundingClosed = !supportAvailable ||
    Boolean(project.support_closed_at) || normalizedStatus === 'completed' || normalizedStatus === 'funded'
  const hasPublishedFunding = !project.is_mock &&
    Number.isFinite(project.current_funding) && Number.isFinite(project.target_budget) && targetBudget > 0
  const simulatedSupportLabel = locale === 'nl'
    ? 'Je verkent het steuntraject. Er wordt niets afgeschreven.'
    : locale === 'en'
      ? 'Explore how support works. No payment is taken.'
      : 'Découvrez le parcours de soutien. Aucun montant ne sera prélevé.'
  const projectName = getLocalizedContent(project.name_i18n, locale, project.name_default)

  // Short description for the hero (1–2 sentences, decisive)
  const projectDescription = reef?.intro ?? getLocalizedContent(
    project.description_i18n,
    locale,
    project.description_default || '',
  )

  // Narrative description for the story sheet (long_description preferred, falls back to short)
  const narrativeDescription = reef?.intro ?? getLocalizedContent(
    project.long_description_i18n,
    locale,
    project.long_description_default || projectDescription,
  )

  const producerName = project.producer
    ? getLocalizedContent(project.producer.name_i18n, locale, project.producer.name_default)
    : 'Make the Change'
  const producerDescription = project.producer
    ? getLocalizedContent(
        project.producer.description_i18n,
        locale,
        project.producer.description_default || '',
      )
    : t('subtitle')
  const websiteUrl = project.producer?.contact_website || null
  const websiteLabel = getWebsiteLabel(websiteUrl)
  const producerHref = resolveProducerPath(project.producer)
  // Use a document link for this cross-fiche journey so it does not inherit
  // a parallel route or checkout overlay from the current project.
  const desktopProducerHref = producerHref ? getPathname({
    locale: catalogueLanguage(locale),
    href: project.slug ? { pathname: producerHref, query: { projet: project.slug } } : producerHref,
  }) : null
  const producerEditorialProfile = project.producer?.slug ? producerEditorialProfiles[project.producer.slug] : undefined
  const producerEditorialPhoto = producerEditorialProfile?.photo
  // Only an established identity asset belongs here. Unmapped producers use their name alone.
  const producerLogo = producerEditorialProfile?.logo
  const producerLogoMark = (size: 36 | 48) => producerLogo ? (
    <Image
      data-project-partner-logo
      src={producerLogo}
      alt=""
      width={size}
      height={size}
      sizes={`${size}px`}
      className="shrink-0 rounded-md bg-white object-contain p-1"
    />
  ) : null
  const producerEditorialSummary = producerEditorialProfile?.summary[catalogueLanguage(locale)] ??
    (locale === 'nl' ? 'Deze producent is verbonden aan het project.' : locale === 'en'
      ? 'This producer is linked to the project.' : 'Ce producteur est associé au projet.')

  const isContributionProject = !!(project.is_donation_project && project.donation_options?.length)
  const supportPath = isContributionProject
    ? `/projects/${project.slug}/contribute?source=${reef ? 'field_story' : 'quick_view'}`
    : `/projects/${project.slug}/support?source=quick_view`
  const rewardTabLabel = reef ? reef.supportTab : locale === 'nl'
    ? (isContributionProject ? 'Niveaus' : 'Tegenprestaties')
    : locale === 'en'
      ? (isContributionProject ? 'Tiers' : 'Rewards')
      : (isContributionProject ? 'Paliers' : 'Contreparties')
  const supportRewardTiers = project.support_reward_tiers ?? []
  const donationOptions = project.donation_options ?? []

  const galleryMedia = [
    ...new Set([
      ...(project.hero_image_url ? [project.hero_image_url] : []),
      ...(Array.isArray(project.images) ? project.images : []),
    ]),
  ]

  const titleTransitionName = getEntityViewTransitionName('project', project.id, 'title')

  const partnerLabel = isContributionProject
    ? t('detail.partner_label_contribution')
    : t('detail.partner_label_support')
  const fundingTitle = isContributionProject
    ? t('detail.funding_title_contribution')
    : t('detail.funding_title_support')
  const fundingSubtext = isContributionProject
    ? t('detail.funding_subtext_contribution')
    : t('detail.funding_subtext_support')
  // The orchard's name describes its varieties, not the location of the grove.
  const orchardLead = project.slug === 'oliviers-sardaigne'
    ? locale === 'nl'
      ? { story: 'In Sassari, op Sardinië, worden Toscaanse olijfrassen geteeld en ter plaatse geperst.', use: 'Verzorging van de olijfbomen, de oogst en opvolging van de boomgaard.' }
      : locale === 'en'
        ? { story: 'In Sassari, Sardinia, the grove grows Tuscan olive varieties and presses them on site.', use: 'Olive tree care, the harvest and ongoing work in the grove.' }
        : { story: 'À Sassari, en Sardaigne, l’oliveraie cultive des variétés toscanes et presse ses olives sur place.', use: 'L’entretien des oliviers, la récolte et le suivi de l’oliveraie.' }
    : null
  const studioFields = locale==='fr' ? studioPublication?.editorial : undefined
  const studioCopy = locale==='fr' ? studioPublication : undefined
  const supportPurpose = studioFields?.use ?? reef?.use ?? orchardLead?.use ?? fundingSubtext
  const faqLabels = projectFaqCopy(locale)
  const carnetEligible = process.env.MTC_LISIARO_PREVIEW === '1' && Boolean(project.producer) && !reef && !project.is_donation_project
  const carnetEditorial = carnetEligible ? projectCarnetEditorial(project.slug, locale) : undefined
  const referencePlan = carnetEligible ? producerSupportPlan(project.slug, locale) : undefined
  const producerPlan = referencePlan && studioFields ? {
    ...referencePlan,
    title: studioFields.heading ?? referencePlan.title,
    customDiagram:studioFields.diagramPath,
    customDiagramCredit:studioFields.diagramCredit,
    goal: studioFields.objective ?? referencePlan.goal,
    steps: referencePlan.steps.map(([title,description],i)=>[title,[studioFields.step1,studioFields.step2,studioFields.step3][i] ?? description] as const),
  } : referencePlan
  const inlineSupport = process.env.MTC_LISIARO_PREVIEW === '1'
  const biodexBridge = inlineSupport && process.env.MTC_APP_SURFACE === 'support'
    ? selectProjectBiodexBridge(project.slug, species, locale) : null
  const apiarySheet = inlineSupport && project.is_mock === true && project.slug === MOCK_PROJECT_ANTSIRABE_SLUG
  const apiaryTrial = apiarySheet ? {
    fr: { heading: 'Ce que le soutien pourrait financer', action: 'Essayer un soutien' },
    en: { heading: 'What support could fund', action: 'Try the support journey' },
    nl: { heading: 'Wat je steun zou kunnen financieren', action: 'Verken het steuntraject' },
  }[locale === 'en' || locale === 'nl' ? locale : 'fr'] : null
  const purposeHeading = apiaryTrial?.heading ?? t('detail.support_finances')
  const purposeText = apiaryTrial ? carnetEditorial?.use ?? supportPurpose : supportPurpose
  const fieldDetail = inlineSupport && !reef && !producerPlan ? projectInlineSupport(project.slug, locale) : undefined
  const followUpAnchor = reef ? 'reef-field-note' : 'suivi'
  const heroMedia = projectHeroMedia(project.slug, coverImage, galleryMedia, locale)
  const projectHero = <ProjectQuickViewHero desktopCarnet={Boolean(reef || carnetEligible)} coverImage={heroMedia.cover} coverFallback={heroMedia.fallback} embeddedCredit={heroMedia.embeddedCredit} media={heroMedia.media} notes={heroMedia.notes} locale={locale} projectId={project.id} projectName={projectName} projectSlug={project.slug} />
  const similarTitle = t(getSimilarProjectsTitleKey(project.type))
  const overviewSummary = reef?.intro ?? getOverviewSummary(project.type, projectLocationLabel, projectDescription)
  const overviewUseCases = getOverviewUseCases(project.type, isContributionProject)
  const overviewTrustText = reef?.context ?? (project.producer
    ? `Projet porté avec ${producerName}${projectLocationLabel ? `, partenaire terrain à ${projectLocationLabel}` : ''}. Le suivi, les actualités et les preuves d’impact permettent de comprendre ce qui se passe après votre soutien.`
    : 'Projet suivi par Make the Change, avec des actualités et des preuves d’impact pour rendre l’avancement lisible après votre soutien.')

  const producerPanel = project.producer ? (
    <div data-project-producer-chapter className="px-4 pt-6 sm:px-5">
      <section data-project-chapter-wide data-project-partner-feature>
        {producerEditorialPhoto ? (
          <figure data-project-partner-photo>
            <Image {...producerEditorialPhoto} alt="" sizes="(min-width: 1280px) 340px, 300px" />
          </figure>
        ) : null}
        <div>
          <p>{partnerLabel}</p>
          <h3 className="flex items-center gap-2.5">{producerLogoMark(36)}<span>{producerName}</span></h3>
          <p>
            <span data-carnet-default-copy>{producerEditorialSummary}</span>
            {carnetEditorial?.partnerNote && <span data-carnet-specific-copy>{carnetEditorial.partnerNote}</span>}
          </p>
          {desktopProducerHref ? <ProducerProfileLink href={desktopProducerHref} locale={locale} /> : null}
        </div>
      </section>
      <div data-project-chapter-compact>
      <div className="h-px bg-white/[0.06]" />
      <p className="py-3 text-[10px] font-black uppercase tracking-[0.16em] text-white/25">
        {partnerLabel}
      </p>
      <div className="h-px bg-white/[0.06]" />

      {producerHref ? (
        <Link
          href={process.env.MTC_LISIARO_PREVIEW === '1' && process.env.MTC_APP_SURFACE === 'support' && project.slug ? { pathname: producerHref, query: { projet: project.slug } } : producerHref}
          className="group flex w-full cursor-pointer items-center gap-4 py-4 transition-all duration-200 hover:bg-white/[0.03] active:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-inset focus-visible:ring-2 focus-visible:ring-lime-400/60"
        >
          {producerLogoMark(48)}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground underline-offset-4 group-hover:underline">
              {producerName}
            </p>
            <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
              {producerDescription}
            </p>
          </div>
          <ChevronRight className="h-4 w-4 shrink-0 text-white/20" aria-hidden="true" />
        </Link>
      ) : (
        <div className="flex w-full items-center gap-4 py-4">
          {producerLogoMark(48)}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-foreground">{producerName}</p>
            <p className="mt-0.5 line-clamp-1 text-sm text-muted-foreground">
              {producerDescription}
            </p>
          </div>
          {websiteUrl && websiteLabel ? (
            <a
              href={websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              <Globe className="h-3 w-3" aria-hidden="true" />
              {websiteLabel}
            </a>
          ) : null}
        </div>
      )}

      </div>

      {producerAdvantages.length > 0 ? (
        <div className="mt-10">
          <ProjectPartnerAdvantagesSection
            advantages={producerAdvantages}
            producerName={producerName}
            locale={locale}
            isSimulation={project.is_mock === true}
            demoteDiscounts={project.slug === 'oliviers-sardaigne'}
          />
        </div>
      ) : null}

      {!isContributionProject && producerProducts && producerProducts.length > 0 ? (
        <div className="mt-10">
          <Suspense fallback={null}><ProjectProducerProductsSection products={producerProducts} locale={locale} /></Suspense>
        </div>
      ) : null}
    </div>
  ) : (
    <div className="px-4 pt-6 text-sm text-white/45 sm:px-5">
      Aucun producteur n'est rattaché à ce projet pour le moment.
    </div>
  )

  const fundingPanel = (
    <div className="px-4 sm:px-5">
      <p data-mtc-project-funding-heading={hasPublishedFunding ? 'published' : 'simple'} className="mb-1 text-[10px] font-black uppercase tracking-[0.16em] text-white/30">
        {hasPublishedFunding ? fundingTitle : locale === 'nl' ? 'Steun aan het project' : locale === 'en' ? 'Project support' : 'Soutien au projet'}
      </p>
      <div data-mtc-project-scope-card>
        <p>{purposeHeading}</p>
        <p>{purposeText}</p>
      </div>
      <p data-mtc-project-funding-context={project.is_mock && !isFundingClosed ? "simulation" : "standard"} className="mb-3 text-xs leading-relaxed text-muted-foreground">
        {!supportAvailable ? supportUnavailableLabel : project.is_mock && !isFundingClosed ? simulatedSupportLabel : fundingSubtext}
      </p>

      {hasPublishedFunding ? (
        <>
          <div>
            <div className="mb-2 flex items-baseline justify-between">
              <div className="flex items-baseline">
                <span
                  className="text-2xl font-bold tabular-nums tracking-tight"
                  style={{ color: glowRgba(0.9) }}
                >
                  {formatAmountNumber(currentFunding)}{' '}
                  <span style={{ color: glowRgba(0.55) }} className="text-lg">
                    EUR
                  </span>
                </span>
                <span className="ml-2 text-sm font-medium tabular-nums text-white/50">
                  / {formatAmountNumber(targetBudget)} EUR
                </span>
              </div>
              <span className="text-sm font-bold tabular-nums tracking-tight text-white">
                {Math.round(fundingProgress)}%
              </span>
            </div>
            <Progress
              value={fundingProgress}
              locale={locale}
              aria-label={fundingTitle}
              className="h-2 rounded-full bg-[#141C26]"
              indicatorClassName={PROGRESS_INDICATOR_CLASS[glowTone]}
            />
          </div>
          <ProjectFundingSheet
            targetBudget={targetBudget}
            currentFunding={currentFunding}
            fundingProgress={fundingProgress}
            projectType={project.type}
            isContributionProject={isContributionProject}
            fundingTitle={fundingTitle}
            indicatorClassName={PROGRESS_INDICATOR_CLASS[glowTone]}
          />
        </>
      ) : null}
    </div>
  )

  const rewardsPanel = reef ? (
    <section data-reef-simulation className="space-y-4 px-4 pt-6 sm:px-5">
      <h3 className="text-xl font-semibold text-foreground">{reef.supportLabel}</h3>
      <p className="text-sm leading-relaxed text-muted-foreground">{reef.supportDetail}</p>
      <Link href={supportPath} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-bold text-primary-foreground">
        {reef.supportLabel}<ChevronRight size={17} aria-hidden="true" />
      </Link>
    </section>
  ) : (
    <section data-project-rewards-chapter className="px-4 pt-6 sm:px-5">
      <p data-project-chapter-compact className="mb-1 text-[10px] font-black uppercase tracking-[0.16em] text-white/30">
        {rewardTabLabel}
      </p>
      <h2 data-project-chapter-compact className="text-2xl font-black tracking-tight text-white">
        {isContributionProject
          ? 'Choisir un palier de contribution'
          : 'Choisissez comment soutenir ce projet'}
      </h2>
      <p data-project-reward-intro className="mt-2 text-sm leading-relaxed text-white/48">
        {isContributionProject
          ? 'Ces paliers financent le projet et activent le suivi terrain, sans contrepartie produit.'
          : project.is_mock === true ? faqLabels.rewardIntroDemo : faqLabels.rewardIntro}
      </p>

      <div data-project-rewards-options className="-mx-4 mt-7 border-t border-white/[0.08] sm:-mx-5">
        {isContributionProject ? (
          donationOptions.map((option) => (
            <EditorialRewardRow
              key={option.id}
              href={getDonationOptionHref(project.slug, option.id)}
              eyebrow="Contribution"
              title={option.name}
              description={
                option.impact.description ?? `${option.quantity} ${option.unitLabel} soutenu(s)`
              }
              amount={`${formatAmountNumber(option.price)} €`}
              ctaLabel="Contribuer"
              meta={
                <>
                  {option.rewards.certificate ? <span>Recu de contribution</span> : null}
                  {option.rewards.photo ? <span>Photos terrain</span> : null}
                  {option.rewards.location ? <span>Localisation</span> : null}
                  {option.rewards.updates ? <span>Actualites incluses</span> : null}
                </>
              }
            />
          ))
        ) : (
          <>
            <EditorialRewardRow
              href={supportPath}
              eyebrow={faqLabels.rewardNone}
              title={locale === 'en' ? 'Custom amount' : locale === 'nl' ? 'Vrij bedrag' : 'Montant au choix'}
              description="Vous choisissez votre montant, sans livraison. Les nouvelles du terrain restent accessibles sur la fiche du projet."
              amount="Libre"
              ctaLabel={locale === 'en' ? 'Choose an amount' : locale === 'nl' ? 'Kies een bedrag' : 'Soutenir librement'}
              meta={
                <>
                  <span>Suivi du projet</span>
                  {project.is_mock !== true && <span>Trace de soutien</span>}
                </>
              }
              accentLine={project.is_mock === true ? null : "Avantages partenaires selon le montant"}
            />
            {supportRewardTiers.map((tier) => (
              <EditorialRewardRow
                key={tier.id}
                href={getSupportTierHref(project.slug, tier)}
                visual={hasSupportRewardVisual(tier)
                  ? <SupportRewardVisual slug={project.slug} reward={tier} locale={locale} variant="catalogue" />
                  : null}
                visualLayout={hasSupportRewardVisual(tier)
                  ? knownRewardImage(project.slug, tier) ? 'photo' : 'illustration'
                  : undefined}
                eyebrow={tier.rewardType === 'physical' ? faqLabels.rewardPhysical : tier.rewardType === 'experience' ? faqLabels.rewardExperience : faqLabels.rewardNone}
                title={project.is_mock === true ? producerSupportTierCopy(tier, locale).title : tier.title}
                description={tier.description}
                amount={`${formatAmountNumber(tier.amount)} €`}
                ctaLabel={getSupportTierCtaLabel(tier, locale)}
                badgeLabel={getSupportTierBadgeLabel(tier)}
                meta={
                  <>
                    <span>{tier.impactSummary}</span>
                    {tier.rewardLabel ? (
                      <span>{project.is_mock === true ? producerSupportTierCopy(tier, locale).rewardLabel : tier.rewardLabel}</span>
                    ) : (
                      <span>{faqLabels.rewardNone}</span>
                    )}
                    {tier.requiresShipping ? <span>{project.is_mock === true ? faqLabels.rewardShippingDemo : faqLabels.rewardShipping}</span> : null}
                    {tier.rewardLabel ? <span>{project.is_mock === true ? faqLabels.rewardWaiverDemo : faqLabels.rewardWaiver}</span> : null}
                  </>
                }
                accentLine={tier.unlockedAdvantageLabel ? project.is_mock === true
                  ? (locale === 'nl' ? 'Geen voordeel geactiveerd tijdens de proef.' : locale === 'en' ? 'No benefit is activated during the trial.' : 'Aucun avantage activé pendant l’essai.')
                  : tier.unlockedAdvantageLabel : null}
              />
            ))}
          </>
        )}
      </div>
    </section>
  )

  const tabs: ProjectDetailTab[] = [
    {
      id: 'overview',
      label: locale === 'nl' ? 'Overzicht' : locale === 'en' ? 'Overview' : 'Aperçu',
      content: (
        <div data-project-overview-chapter className="pt-6">
          <section className="px-4 sm:px-5">
            <p data-project-chapter-compact className="mb-1 text-[10px] font-black uppercase tracking-[0.16em] text-white/30">
              En bref
            </p>
            <div data-project-brief className="rounded-2xl border border-white/[0.08] bg-[radial-gradient(circle_at_18%_0%,rgba(190,242,100,0.11),transparent_34%),rgba(255,255,255,0.035)] p-4 shadow-[0_18px_44px_rgba(0,0,0,0.24)]">
              <h2 className="text-[22px] font-black leading-[1.08] tracking-tight text-white">
                Pourquoi soutenir ce projet
              </h2>
              <p className="mt-2 text-[14px] leading-relaxed text-white/62">{overviewSummary}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-black text-white/42">
                {projectLocationLabel ? (
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.035] px-2.5 py-1">
                    Terrain: {projectLocationLabel}
                  </span>
                ) : null}
                {project.producer ? (
                  <span className="rounded-full border border-white/[0.08] bg-white/[0.035] px-2.5 py-1">
                    Partenaire: {producerName}
                  </span>
                ) : null}
              </div>
            </div>
          </section>

          {reef&&!studioFields?.diagramPath ? (
            <div className="px-4 sm:px-5"><ReefFieldDiagram locale={locale} steps={reef.phases} /></div>
          ) : !reef&&!producerPlan ? (
            <section data-project-legacy-use-cases={inlineSupport ? true : undefined} className="mt-7 px-4 sm:px-5">
              <p className="mb-1 text-[10px] font-black uppercase tracking-[0.16em] text-white/30">
                Votre soutien sert à
              </p>
              <div data-project-use-cases className="mt-2 border-y border-white/[0.08]">
                {overviewUseCases.map((item) => (
                  <OverviewUseCaseRow
                    key={item.title}
                    icon={item.icon}
                    title={item.title}
                    description={item.description}
                    accentColor={glowRgba(0.9)}
                  />
                ))}
              </div>
            </section>
          ) : null}
          {producerPlan && <ProjectProducerSupportPlan plan={producerPlan} />}
          <div className="mx-4 sm:mx-5">
            <PublishedEditorialDetails kind="project" fields={studioFields} locale={locale}
              omit={producerPlan?['heading','objective','step1','step2','step3','use','location','illustrationCredit','diagramPath','diagramCredit']:['use','illustrationCredit']} />
          </div>
          {!producerPlan && carnetEditorial?.illustration && (
            <figure data-pc-exclusive className="pc-project-illustration">
              <img src={carnetEditorial.illustration.src} srcSet={`${carnetEditorial.illustration.src.replace('-1000.webp', '-700.webp')} 700w, ${carnetEditorial.illustration.src} 1000w`} sizes="(max-width: 1440px) 57vw, 820px" alt={carnetEditorial.illustration.alt} width={1000} height={666} loading="lazy" decoding="async" />
              <figcaption>{carnetEditorial.illustration.caption}</figcaption>
            </figure>
          )}
          {!producerPlan && carnetEditorial?.steps && <details data-pc-exclusive className="pc-disc pc-project-steps">
            <summary>{carnetEditorial.steps.label}</summary>
            <ol>{carnetEditorial.steps.steps.map(step => <li key={step}>{step}</li>)}</ol>
          </details>}

          {biodexBridge && <div data-project-curated-biodex-placement className="px-4 sm:px-5">
            <ProjectBiodexBridge entry={biodexBridge} />
          </div>}

          {!reef && <ProjectBudgetContext
            locale={locale}
            isSimulation={project.is_mock === true}
            targetBudget={project.target_budget}
            proposedUse={carnetEditorial?.use ?? supportPurpose}
            hasIllustratedPlan={Boolean(producerPlan)}
          />}

          <section data-project-chapter-compact className="mt-7 px-4 sm:px-5">
            <div className="grid grid-cols-[38px_minmax(0,1fr)] gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
              <div
                className="grid h-[38px] w-[38px] place-items-center rounded-full bg-white/[0.045]"
                style={{ color: glowRgba(0.92) }}
              >
                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-[15px] font-black leading-snug text-white">
                  Pourquoi faire confiance
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/50">
                  {overviewTrustText}
                </p>
              </div>
            </div>
          </section>

          <div data-producer-plan-reference={producerPlan ? true : undefined} className="mt-8 px-4 sm:px-5">
            <ProjectBiodexSheet
              species={species?.filter(item => item.id !== biodexBridge?.id) ?? []}
              projectType={project.type}
              projectSlug={project.slug}
              isContributionProject={isContributionProject}
              inlineFollowUp={inlineSupport ? { locale, anchor: `#${followUpAnchor}`, detail: fieldDetail, showSupport: !reef && !producerPlan } : undefined}
              description={narrativeDescription}
              producerName={project.producer ? producerName : undefined}
              producerLocation={projectLocationLabel ?? undefined}
              projectEditorial={inlineSupport && (orchardLead || reef || apiarySheet) ? {
                kind: reef ? 'reef' : apiarySheet ? 'apiary' : 'olive',
                title: apiarySheet && locale === 'nl' ? 'Bijenstanden van onafhankelijke imkers' : projectName,
                locale,
                image: sanitizeImageUrl(heroMedia.compact ?? heroMedia.cover) ?? undefined,
              } : undefined}
            />
          </div>
          <div className="mt-10"><div className="contents" data-mtc-project-inline-funding>{fundingPanel}</div></div>
          <div className="mx-4 mt-8 sm:mx-5">
            <Suspense fallback={null}>
              <PublishedProjectRelations slug={project.slug} locale={locale} />
            </Suspense>
          </div>
          <div className="mt-12 w-full max-w-full overflow-hidden px-4 sm:px-5">
            <SimilarProjectsCarousel
              locale={locale}
              relatedProjects={relatedProjects}
              title={similarTitle}
            />
          </div>
        </div>
      ),
    },
    {
      id: 'impact',
      label: 'Impact',
      content: (
        <>
        {reef ? (
          <section data-reef-projection className="mx-4 mt-6 space-y-3 rounded-lg border border-border p-5 sm:mx-5">
            <h3 className="text-xl font-semibold text-foreground">{reef.impactLabel}</h3>
            <p className="text-sm leading-relaxed text-muted-foreground">{reef.impact}</p>
            <a href="#reef-field-note" className="inline-flex min-h-11 items-center font-semibold text-foreground underline underline-offset-4">{reef.journal}</a>
          </section>
        ) : <ProjectObservationStatus locale={locale} />}
        </>
      ),
    },
    { id: 'producer', label: locale === 'nl' ? 'Producent' : locale === 'en' ? 'Producer' : 'Producteur', content: producerPanel },
    ...(!isFundingClosed ? [{ id: 'rewards' as const, label: rewardTabLabel, content: rewardsPanel }] : []),
    {
      id: 'updates',
      label: reef?.journal ?? (locale === 'nl' ? 'Nieuws' : locale === 'en' ? 'Updates' : 'Actualités'),
      content: (
        <div id={inlineSupport && !reef && !carnetEligible ? followUpAnchor : undefined} tabIndex={inlineSupport && !reef && !carnetEligible ? -1 : undefined} data-project-diary-chapter className="px-4 pt-6 sm:px-5">
          <Suspense fallback={null}><LisiaroFieldNotes slug={project.slug} language={catalogueLanguage(locale)} showEmpty /></Suspense>
          {reef && <ReefFieldNotebook locale={locale} />}
        </div>
      ),
    },
    {
      id: 'faq',
      label: 'FAQ',
      content: (
        <>
        {reef && <p data-project-chapter-compact className="mx-4 mt-5 rounded-lg border border-border p-4 text-sm text-muted-foreground sm:mx-5">{reef.noReward}</p>}
        <DesktopProjectFaq
          fieldNotebook={Boolean(reef)}
          fundingPurpose={carnetEditorial?.use ?? supportPurpose}
          hasRewardOptions={!isContributionProject && supportRewardTiers.some((tier) => Boolean(tier.rewardLabel))}
          isMock={project.is_mock === true}
          locale={locale}
          projectSlug={project.slug}
          supportOpen={!isFundingClosed}
        />
        <section data-project-chapter-compact className="px-4 pt-6 sm:px-5">
          <p className="mb-1 text-[10px] font-black uppercase tracking-[0.16em] text-white/30">
            FAQ
          </p>
          <div className="rounded-2xl border border-white/[0.08] bg-white/[0.035] p-4">
            <p className="text-sm font-black text-white">
              {isContributionProject
                ? 'Contribution sans contrepartie produit'
                : 'Soutien avec contrepartie optionnelle'}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-white/48">
              {reef ? reef.noReward : isContributionProject
                ? 'Votre contribution finance le projet, active le suivi terrain et ne constitue pas un achat produit.'
                : 'Les paliers peuvent inclure une contrepartie. Vous pourrez aussi y renoncer au checkout pour laisser davantage de valeur au projet.'}
            </p>
          </div>
        </section>
        </>
      ),
    },
  ]

  return (
    <div className="relative flex h-full flex-col overflow-x-hidden">
      <div className="relative flex min-h-0 flex-1 flex-col overflow-x-hidden h-full">
        <div
          data-modal-scroll-root data-mtc-wide-project-detail data-mtc-project-desktop-layout
          className="flex-1 min-h-0 overflow-y-auto overscroll-contain overscroll-x-none touch-pan-y"
        >
          <ProjectDetailTabs
            opening={
              <div data-mtc-project-opening data-project-atmosphere={glowTone}>
                {projectHero}

                <div data-mtc-wide-project-intro id="project-overview" className="scroll-mt-20 px-4 pt-5 sm:px-5">
                  {project.producer ? (
                    <p data-mtc-project-hero-owner className="mb-1 text-sm font-bold text-foreground">
                      {desktopProducerHref ? (
                        <a className="underline decoration-border underline-offset-4 hover:decoration-current" href={desktopProducerHref}>
                          {producerName}
                        </a>
                      ) : producerName}
                    </p>
                  ) : null}
                  {project.address_country_code && countryName ? (
                    <ProjectCountrySheet
                      countryCode={resolvedIso ?? project.address_country_code}
                      countryName={countryName}
                      city={project.address_city}
                      projectType={project.type}
                      speciesCount={species?.length ?? 0}
                      relatedProjects={relatedProjects}
                      latitude={project.latitude}
                      longitude={project.longitude}
                      locale={locale}
                    />
                  ) : null}

                  <h1
                    className="mt-3 text-3xl font-black tracking-tighter text-foreground sm:text-4xl"
                    style={{ viewTransitionName: titleTransitionName }}
                  >
                    {projectName}
                  </h1>

                  {projectDescription ? (
                    <p data-lz-fiche-copy className="mt-2 line-clamp-3 text-sm leading-relaxed text-white/75 sm:text-base">
                      {orchardLead ? (
                        <>
                          <span data-mtc-project-story-mobile>{projectDescription}</span>
                          <span data-mtc-project-story-desktop>{studioCopy?.summary ?? orchardLead.story}</span>
                        </>
                      ) : projectDescription}
                    </p>
                  ) : null}

                  {reef && <p data-lz-fiche-caption className="mt-2 text-xs text-muted-foreground">{reef.imageCaption}</p>}

                  <div data-mtc-project-scope-inline className="mt-3 rounded-xl bg-white/[0.04] px-3 py-2.5">
                    <p className="text-[10px] font-black uppercase tracking-[0.14em] text-white/30">
                      {purposeHeading}
                    </p>
                    <p data-lz-fiche-copy className="mt-1 text-sm leading-relaxed text-white/55">{apiaryTrial ? purposeText : reef?.use ?? fundingSubtext}</p>
                  </div>

                  {reef && <a href="#reef-field-note" className="inline-flex min-h-11 items-center text-sm font-semibold text-foreground underline underline-offset-4">{reef.journal}</a>}

                  {!project.is_mock && launchDateFormatted ? (
                    <p className="mt-2 text-[11px] text-white/30">
                      {t('detail_page.cover.launched_on', { date: launchDateFormatted })}
                    </p>
                  ) : null}
                </div>
              </div>
            }
            tabs={tabs.map((tab, index) => ({
              ...tab,
              content: (
                <>
                  <ProjectChapterHeading id={tab.id} index={index} locale={locale} fieldNotebook={Boolean(reef)} />
                  {tab.content}
                </>
              ),
            }))}
            producerCarnet={reef ? {
              variant: 'reef',
              title: projectName,
              location: projectLocationLabel,
              summary: studioCopy?.summary ?? reef.desktopIntro,
              use: supportPurpose,
              partner: producerName,
              cover: heroMedia.compact ?? coverImage,
              imageCaption: studioFields?.illustrationCredit ?? reef.imageCaption,
              simulation: project.is_mock === true,
              hero: projectHero,
            } : carnetEligible ? {
              title: projectName,
              headline: studioCopy ? undefined : carnetEditorial?.headline,
              location: studioFields?.location ?? carnetEditorial?.location ?? projectLocationLabel,
              regionNote: carnetEditorial?.regionNote,
              summary: studioCopy?.summary ?? carnetEditorial?.summary ?? orchardLead?.story ?? projectDescription,
              use: carnetEditorial?.use ?? supportPurpose,
              partner: producerName,
              cover: heroMedia.compact ?? coverImage,
              imageCaption: studioFields?.illustrationCredit,
              embeddedImageCaption: heroMedia.embeddedCredit,
              projectHeading: carnetEditorial?.projectHeading,
              hasIllustratedPlan: Boolean(producerPlan),
              locationDetails: project.address_country_code && countryName ? <ProjectCountrySheet
                countryCode={resolvedIso ?? project.address_country_code}
                countryName={countryName}
                city={project.address_city}
                projectType={project.type}
                speciesCount={species?.length ?? 0}
                relatedProjects={relatedProjects}
                latitude={project.latitude}
                longitude={project.longitude}
                locale={locale}
                triggerLabel={locale === 'nl' ? 'Bekijk de plek' : locale === 'en' ? 'Explore the location' : 'Voir le lieu'}
              /> : undefined,
              simulation: project.is_mock === true,
              hero: projectHero,
            } : undefined}
            isFundingClosed={isFundingClosed}
            isContributionProject={isContributionProject}
            closedLabel={supportAvailable ? t('detail.funding_closed') : supportUnavailableLabel}
            contributionCtaLabel={reef?.supportLabel ?? t('detail.cta_contribute')}
            fieldNotebookAnchor={reef || (inlineSupport && !carnetEligible) ? followUpAnchor : undefined}
            fieldRestorationAnchor={reef ? reefRestorationAnchor : undefined}
            supportCtaLabel={apiaryTrial?.action ?? (project.is_mock === true && !isContributionProject
              ? locale === 'nl' ? 'Bekijk de opties voor steun' : locale === 'en' ? 'See support options' : 'Voir les options de soutien'
              : 'Choisir une contrepartie')}
            desktopSupportCtaLabel={apiaryTrial?.action ?? (locale === 'nl' ? 'Kies hoe je steunt' : locale === 'en' ? 'Choose how to support' : 'Choisir un soutien')}
            desktopFunding={fundingPanel}
            mobileFundingNote={project.is_mock && !isFundingClosed ? simulatedSupportLabel : undefined}
          />
        </div>
      </div>
    </div>
  )
}
