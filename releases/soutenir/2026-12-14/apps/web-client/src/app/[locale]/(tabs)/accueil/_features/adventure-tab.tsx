import { ArrowRight, MapPin, Newspaper } from 'lucide-react'
import { getImageProps } from 'next/image'
import { Link } from '@/i18n/navigation'
import { formatCompact } from '@/lib/formatters'
import { projectCatalogueAction } from '@/app/[locale]/(tabs)/projects/_features/project-catalogue-copy'

export type SupportedProjectCard = {
  id: string
  name: string
  slug: string
  imageUrl: string | null
  fundingProgress: number
  amountSupported: number
  supportedAt: string
  href: string
  latestUpdate: {
    title: string
    postedAt: string
  } | null
}

export type AccueilProjectCard = {
  name: string
  description: string
  href: string
  location: string
  imageUrl: string | null
  fundingProgress: number
  typeLabel: string
  impactValue: number
  impactLabel: string
}

type AccueilTabProps = {
  displayName: string | null
  supportedProjects: SupportedProjectCard[]
  recommendedProject: AccueilProjectCard | null
  impactPoints: number
  isDemo: boolean
  locale: string
}

function formatRelativeUpdate(iso: string): string {
  try {
    const date = new Date(iso)
    const now = new Date()
    const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
    if (diffDays === 0) return "aujourd'hui"
    if (diffDays === 1) return 'hier'
    if (diffDays < 7) return `il y a ${diffDays} j`
    if (diffDays < 30) return `il y a ${Math.floor(diffDays / 7)} sem`
    return new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(date)
  } catch {
    return ''
  }
}

type HomePhotoProps = {
  src: string
  alt: string
  sizes: string
  loading?: 'eager' | 'lazy'
  priority?: boolean
}

const EMPTY_PIXEL = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

function HomePhoto({ src, alt, sizes, loading = 'lazy', priority = false }: HomePhotoProps) {
  const localRaster = /^\/(?!\/)[^?#]+\.(?:png|jpe?g|webp|avif)$/i.test(src)
  const optimized = localRaster ? getImageProps({ src, alt, width: 1200, height: 900, sizes }).props : null

  return (
    <picture className="block h-full w-full">
      <source media="(width < 64rem)" srcSet={optimized?.srcSet ?? src} sizes={optimized?.sizes} />
      <img
        src={EMPTY_PIXEL}
        alt={alt}
        decoding="async"
        loading={loading}
        fetchPriority={priority ? 'high' : undefined}
        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
      />
    </picture>
  )
}

function SupportedProjectCardView({ project, isDemo }: { project: SupportedProjectCard; isDemo: boolean }) {
  return (
    <Link
      href={project.href}
      className="group block text-left transition-transform duration-200 active:scale-[0.98]"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-3xl bg-white/5">
        {project.imageUrl ? (
          <HomePhoto src={project.imageUrl} alt={project.name} sizes="calc(100vw - 3rem)" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/20">
            <MapPin className="h-10 w-10" />
          </div>
        )}
      </div>

      <div className="mt-3 px-1">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-lime-400/80">
          {isDemo ? "Soutien d’essai" : "Tu soutiens"}
        </p>
        <h3 className="mt-1 text-[20px] font-black leading-[1.1] tracking-tight text-white">
          {project.name}
        </h3>

        <p className="mt-2 text-[13px] text-white/55">
          <span className="font-bold text-white">{project.amountSupported} €</span> {isDemo ? "simulés" : "apportés"}
        </p>

        {!isDemo && project.latestUpdate ? (
          <p className="mt-3 flex items-start gap-2 text-[13px] leading-snug text-white/70">
            <Newspaper className="mt-[3px] h-3.5 w-3.5 shrink-0 text-teal-300/80" aria-hidden="true" />
            <span>
              <span className="font-semibold text-teal-300">Nouvelle du terrain · {formatRelativeUpdate(project.latestUpdate.postedAt)}</span>{' '}
              · {project.latestUpdate.title}
            </span>
          </p>
        ) : null}

        <div className="mt-4 flex items-center justify-between text-[12px]">
          {!isDemo && <span className="font-semibold tabular-nums text-white/50">{project.fundingProgress}% financé</span>}
          <span className="inline-flex items-center gap-1 font-semibold text-white/70">
            Voir le projet
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  )
}

function RecommendedProjectView({ project, priority, isDemo, locale }: { project: AccueilProjectCard; priority: boolean; isDemo: boolean; locale: string }) {
  const action = isDemo && projectCatalogueAction(project.href.split('/').at(-1) ?? '', locale)
  return (
    <Link
      href={project.href}
      data-mtc-wide-home-story
      className="group block text-left transition-transform duration-200 active:scale-[0.98]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-white/5">
        {project.imageUrl ? (
          <HomePhoto
            src={project.imageUrl}
            alt={project.name}
            sizes="(min-width: 48rem) 55vw, calc(100vw - 2rem)"
            loading={priority ? 'eager' : 'lazy'}
            priority={priority}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/20">
            <MapPin className="h-10 w-10" />
          </div>
        )}
      </div>

      <div className="mt-3 px-1">
        <p className="text-[10px] font-black uppercase tracking-[0.16em] text-white/40">
          {project.typeLabel}
        </p>
        <h3 className="mt-1 text-[22px] font-black leading-[1.1] tracking-tight text-white">
          {project.name}
        </h3>

        <div className="mt-2 flex items-center gap-1.5 text-[13px] text-white/55">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{project.location}</span>
        </div>

        <p className="mt-3 line-clamp-2 text-[13px] leading-relaxed text-white/60">
          {project.description}
        </p>

        {isDemo ? (action && <p className="mt-3 text-[13px] text-muted-foreground">{action}</p>) : <div className="mt-4 flex items-baseline gap-2 text-[13px]">
          <span className="text-[18px] font-black tabular-nums tracking-tight text-lime-400">
            {formatCompact(project.impactValue)}
          </span>
          <span className="font-medium text-white/60">{project.impactLabel}</span>
        </div>}
        <span data-mtc-desktop className="mtc-field-inline">Lire le carnet du projet <ArrowRight size={17} aria-hidden="true" /></span>
      </div>
    </Link>
  )
}

export function AccueilTab({
  displayName,
  supportedProjects,
  recommendedProject,
  isDemo,
  locale,
}: AccueilTabProps) {
  const firstName = displayName?.split(' ')[0] ?? null
  const hasSupportedProjects = supportedProjects.length > 0

  return (
    <div data-mtc-home-existing data-mtc-wide-home data-mtc-wide-content className="mx-auto flex w-full max-w-3xl flex-col gap-12 px-4 pb-24 pt-[max(1.5rem,env(safe-area-inset-top))]">
      {/* HERO */}
      <header data-mtc-wide-home-intro className="px-1">
        <p data-mtc-desktop className="mtc-field-kicker">Projets et nouvelles</p>
        <h1 className="text-[28px] font-black leading-tight tracking-tight text-white">
          <span data-mtc-handheld>{firstName ? `Salut ${firstName},` : 'Salut,'}</span>
          <span data-mtc-desktop>{hasSupportedProjects ? 'Des nouvelles de vos projets.' : 'Le terrain, de plus près.'}</span>
        </h1>
        <p className="mt-1 text-[14px] font-medium leading-relaxed text-white/55">
          {hasSupportedProjects
            ? 'Voici les projets que tu soutiens.'
            : 'Prêt à soutenir un projet ? Voici un projet à découvrir.'}
        </p>
        <Link data-mtc-desktop href="/projects" className="mtc-field-action">Découvrir les projets <ArrowRight size={17} aria-hidden="true" /></Link>
      </header>

      {/* SECTION 1 — Mes projets actifs */}
      {hasSupportedProjects ? (
        <section aria-labelledby="accueil-projects-title">
          <p
            id="accueil-projects-title"
            className="mb-4 px-1 text-[10px] font-black uppercase tracking-[0.16em] text-white/30"
          >
            Mes projets actifs
          </p>

          <div data-mtc-home-grid className="flex flex-col gap-8">
            {supportedProjects.map((project) => (
              <SupportedProjectCardView key={project.id} project={project} isDemo={isDemo} />
            ))}
          </div>
        </section>
      ) : null}

      {/* SECTION 2 — Découvrir un projet */}
      {recommendedProject ? (
        <section aria-labelledby="accueil-recommended-title">
          <div className="mb-4 flex items-end justify-between px-1">
            <p
              id="accueil-recommended-title"
              className="text-[10px] font-black uppercase tracking-[0.16em] text-white/30"
            >
              {hasSupportedProjects ? 'Découvrir un autre projet' : 'Découvrir un projet'}
            </p>
            <Link
              href="/projects"
              className="inline-flex items-center gap-1 text-[12px] font-semibold text-white/45 active:text-white/65"
            >
              Tout voir
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          <RecommendedProjectView project={recommendedProject} priority={!hasSupportedProjects} isDemo={isDemo} locale={locale} />
        </section>
      ) : null}

    </div>
  )
}
