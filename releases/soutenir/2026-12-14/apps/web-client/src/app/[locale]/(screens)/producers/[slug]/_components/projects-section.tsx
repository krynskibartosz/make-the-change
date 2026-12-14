'use client'

import { photoSrcSet } from '@/lib/media/photo-srcset'
import { ArrowUpRight, Info, Leaf, MapPin } from 'lucide-react'
import { useState } from 'react'
import { useLocale } from 'next-intl'
import type { ImpactSummary } from '@/app/[locale]/(site)/producers/_features/mock-producers'
import { Link } from '@/i18n/navigation'
import { formatCompact } from '@/lib/formatters'
import { ImpactKindIcon } from '@/lib/impact-icons'
import { getProjectImpactDisplay } from '@/lib/impact-calculator'
import { resolveLocationDisplay } from '@/lib/location'
import { MobileSheet } from '@/components/ui/mobile-sheet'
import type { ProducerProject } from '../producer-detail-data'
import { producerTypography as typo } from './producer-typography'
import { partnerWords } from './partner-carnet'
import { projectCatalogueAction } from '@/app/[locale]/(tabs)/projects/_features/project-catalogue-copy'

type ProjectsSectionProps = {
  projects: ProducerProject[]
  title?: string
  subtitle?: string
  impactSummary?: ImpactSummary
  producerName?: string
}


function CarouselProjectCard({ project, locale }: { project: ProducerProject; locale: string }) {
  const impact = getProjectImpactDisplay(project)
  const locationDisplay = project.address_country_code
    ? resolveLocationDisplay(project.address_country_code, project.address_city, locale)
    : null

  return (
    <li className="w-56 shrink-0 snap-start">
      <Link
        href={project.slug ? `/projects/${project.slug}` : '/projects'}
        className="group block text-left"
      >
        <article className="flex flex-col gap-2">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-white/5">
            {project.hero_image_url ? (
              <img
                src={project.hero_image_url}
                {...photoSrcSet(project.hero_image_url, 'producerCard')}
                loading="lazy"
                decoding="async"
                alt={project.name_default || ''}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Leaf className="h-6 w-6 text-white/20" />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <h3 className={`${typo.cardTitle} line-clamp-2`}>{project.name_default}</h3>

            {locationDisplay && (
              <p className={`flex items-center gap-1 ${typo.cardMeta}`}>
                <MapPin className="h-3 w-3 shrink-0" />
                {locationDisplay.label}
              </p>
            )}

            {impact && impact.value > 0 && (
              <div className="lz-partner-handheld flex items-center gap-1.5">
                <ImpactKindIcon kind={impact.kind} className="h-3 w-3 shrink-0 text-white/50" />
                <p className="text-[13px] font-medium leading-snug text-white/66">
                  <span className="text-white/45">≈</span>{' '}
                  <span className="font-semibold text-white/80">
                    {formatCompact(impact.value)}
                  </span>{' '}
                  <span>{impact.label}</span>
                </p>
              </div>
            )}
            <ProjectAction project={project} locale={locale} />
          </div>
        </article>
      </Link>
    </li>
  )
}

function SingleProjectCard({ project, locale }: { project: ProducerProject; locale: string }) {
  const impact = getProjectImpactDisplay(project)
  const locationDisplay = project.address_country_code
    ? resolveLocationDisplay(project.address_country_code, project.address_city, locale)
    : null

  return (
    <div className="lz-producer-single-project mt-4 px-4">
      <Link
        href={project.slug ? `/projects/${project.slug}` : '/projects'}
        className="group block text-left"
      >
        <article className="flex flex-col gap-3">
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-white/5">
            {project.hero_image_url ? (
              <img
                src={project.hero_image_url}
                {...photoSrcSet(project.hero_image_url, 'producerCard')}
                loading="lazy"
                decoding="async"
                alt={project.name_default || ''}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <Leaf className="h-8 w-8 text-white/20" />
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <h3 className={typo.cardTitleLarge}>{project.name_default}</h3>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              {locationDisplay && (
                <p className={`flex items-center gap-1 ${typo.cardMeta}`}>
                  <MapPin className="h-3 w-3 shrink-0" />
                  {locationDisplay.label}
                </p>
              )}

              {impact && impact.value > 0 && (
                <div className="lz-partner-handheld flex items-center gap-1.5">
                  <ImpactKindIcon kind={impact.kind} className="h-3 w-3 shrink-0 text-white/50" />
                  <p className="text-[13px] font-medium leading-snug text-white/66">
                    <span className="text-white/45">≈</span>{' '}
                    <span className="font-semibold text-white/80">
                      {formatCompact(impact.value)}
                    </span>{' '}
                    <span>{impact.label}</span>
                  </p>
                </div>
              )}
            </div>
            <ProjectAction project={project} locale={locale} />
          </div>
        </article>
      </Link>
    </div>
  )
}

function ProjectAction({ project, locale }: { project: ProducerProject; locale: string }) {
  const action = project.slug && projectCatalogueAction(project.slug, locale)
  return <div className="lz-partner-desktop lz-partner-project-action">
    {action && <p>{action}</p>}
    <span>{partnerWords(locale).viewProject}<ArrowUpRight size={16} aria-hidden="true" /></span>
  </div>
}

export function ProjectsSection({
  projects,
  title = "Les projets qu'ils portent",
  subtitle,
  impactSummary,
  producerName,
}: ProjectsSectionProps) {
  const locale = useLocale()
  const [disclaimerOpen, setDisclaimerOpen] = useState(false)

  if (projects.length === 0) return null

  const projectCount = projects.length
  const countLabel = producerName
    ? `${projectCount} ${projectCount === 1 ? 'projet porté' : 'projets portés'} par ${producerName}`
    : `${projectCount} ${projectCount === 1 ? 'projet lié' : 'projets liés'} à ce partenaire`

  return (
    <>
      <section>
        <div className="px-4">
          <h2 className={typo.sectionTitle}>{title}</h2>
          {subtitle && <p className={`mt-1.5 ${typo.sectionSubtitle}`}>{subtitle}</p>}

          <div className="mt-2 flex flex-col gap-1">
            <p className="lz-partner-handheld text-[13px] font-medium text-white/55">{countLabel}</p>
            <p className="lz-partner-desktop text-[13px] font-medium">{partnerWords(locale).projects(projectCount)}</p>
            {impactSummary?.estimate && (
              <div className="lz-partner-handheld flex items-start gap-1.5">
                <p className="text-[13px] font-medium leading-snug text-white/55">
                  ≈{' '}
                  <span className="font-semibold text-amber-400/70">
                    {formatCompact(impactSummary.estimate)} {impactSummary.unit}
                  </span>{' '}
                  associées aux projets
                </p>
                <button
                  type="button"
                  onClick={() => setDisclaimerOpen(true)}
                  className="shrink-0 text-white/45 transition-colors hover:text-white/60"
                  aria-label="Méthode d'estimation"
                >
                  <Info className="h-3 w-3" />
                </button>
              </div>
            )}
            {Boolean(impactSummary?.estimate) && (
              <p className="lz-partner-handheld lz-producer-estimate-note">Estimation liée aux projets, pas un relevé de terrain.</p>
            )}
          </div>
        </div>

        {projects.length === 1 && projects[0] ? (
          <SingleProjectCard project={projects[0]} locale={locale} />
        ) : (
          <div className="relative mt-4">
            <ul
              className="flex snap-x gap-3 overflow-x-auto px-4 scroll-pl-4 pb-3 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden m-0 list-none"
              data-producer-grid="projects"
              aria-label="Projets du partenaire"
            >
              {projects.map((project) => (
                <CarouselProjectCard key={project.id} project={project} locale={locale} />
              ))}
            </ul>
          </div>
        )}
      </section>

      {impactSummary?.disclaimer && (
        <MobileSheet
          isOpen={disclaimerOpen}
          onClose={() => setDisclaimerOpen(false)}
          title="Méthode d'estimation"
        >
          <div className="pb-2">
            <p className={typo.modalBody}>{impactSummary.disclaimer}</p>
          </div>
        </MobileSheet>
      )}
    </>
  )
}
