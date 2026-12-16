'use client'

import { ArrowDown } from 'lucide-react'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import { useRef } from 'react'
import type {
  EditorialIdentity,
  ProducerLocation,
  VisualAssets,
} from '@/app/[locale]/(site)/producers/_features/mock-producers'
import { useLocale } from 'next-intl'
import { Link } from '@/i18n/navigation'
import { getRandomProducerImage } from '@/lib/placeholder-images'
import { getCountryFlag, resolveCountryCode } from '@/lib/location'
import { useHeroParallax } from '@/hooks/use-hero-parallax'
import { producerTypography as typo } from './producer-typography'

function getLocationFlag(countryName?: string): string {
  if (!countryName) return ''
  const base = (countryName.split(' · ')[0] ?? '').split(',')[0]?.trim() ?? ''
  const iso = resolveCountryCode(base)
  return iso ? getCountryFlag(iso) : ''
}

type ProducerHeroProps = {
  slug?: string | null
  name: string
  tagline?: string
  partnerType?: string
  locations?: ProducerLocation
  images: string[]
  visualAssets?: VisualAssets
  editorialIdentity?: EditorialIdentity
  trustLine?: string
  hasProjects: boolean
  overviewAnchor?: boolean
  featuredProject?: { href: string; name: string }
}

export function ProducerHero({
  slug,
  name,
  tagline,
  partnerType,
  locations,
  images,
  visualAssets,
  editorialIdentity,
  trustLine,
  featuredProject,
  hasProjects,
  overviewAnchor = false,
}: ProducerHeroProps) {
  const locale = useLocale()
  const imageRef = useRef<HTMLImageElement>(null)
  useHeroParallax(imageRef)

  const isIlanga = slug === 'ilanga-nature'
  const isTrilogy = slug === 'trilogy-ocean-restoration'
  const chronology = locale === 'en' ? 'Field work since 2015 · Foundation activity expanded in 2024'
    : locale === 'nl' ? 'Terreinwerk sinds 2015 · Als stichting uitgebreid in 2024'
    : 'Sur le terrain depuis 2015 · Activité élargie en fondation en 2024'
  const coverImage = isIlanga ? '/images/projects/antsirabe-ruchers-1.jpg' : visualAssets?.hero || images[0] || getRandomProducerImage(name.length)
  const logo = visualAssets?.logo?.trim()
  const portraitImage =
    visualAssets?.portrait || images[1] || images[0] || getRandomProducerImage(name.length + 1)

  const displayTagline = editorialIdentity?.tagline || tagline
  const emotionalStatement = editorialIdentity?.emotionalStatement
  const displayPartnerType = editorialIdentity?.partnerType || partnerType

  const fieldLocation = locations?.fieldDetail
    ? `${locations.field} · ${locations.fieldDetail}`
    : locations?.field

  const europeanLocation = locations?.europeanDetail
    ? `${locations.european} · ${locations.europeanDetail}`
    : locations?.european

  const showEuropean = europeanLocation && locations?.european !== locations?.field

  return (
    <section data-producer-hero className="lz-producer-hero relative mx-auto w-full max-w-[70rem] md:grid md:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] md:items-center md:gap-6 md:px-6 md:pt-16 lg:gap-10 lg:px-10 lg:pt-20">
      {/* ── Cover Image ── */}
      <div className="lz-producer-cover-frame" data-lz-organic-light>
        <div className="lz-producer-cover relative h-[clamp(280px,45vw,420px)] w-full overflow-hidden bg-[#1A1F26] md:col-start-2 md:row-start-1 md:h-[clamp(18rem,36vw,30rem)] md:rounded-2xl">
          <img
            ref={imageRef}
            src={coverImage}
            {...photoSrcSet(coverImage, 'editorialHero')}
            alt=""
            loading="eager"
            className="absolute inset-x-0 -top-6 h-[calc(100%+48px)] w-full object-cover"
          />
          {/* Gradient renforcé : lisibilité du titre sur toutes les images */}
          <div aria-hidden="true" className="mtc-cover-fade absolute inset-0 bg-gradient-to-t from-[#0B0F15] via-[#0B0F15]/40 to-transparent md:hidden" />
          <div aria-hidden="true" className="mtc-cover-fade absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#0B0F15] to-transparent md:hidden" />
        </div>
      </div>

      {/* ── Identity Header ── */}
      <div className="lz-producer-identity relative px-4 md:col-start-1 md:row-start-1 md:min-w-0 md:px-0">
        {/* Portrait 72px — identification visuelle claire */}
        <div className="lz-producer-mark absolute -top-[36px] left-4 z-10 h-[72px] w-[72px] rounded-full border border-white/[0.08] bg-transparent shadow-[0_6px_24px_rgba(0,0,0,0.35)] md:static md:mb-5">
          <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white/[0.04]">
            <img
              src={logo || portraitImage}
              {...(!logo ? photoSrcSet(portraitImage, 'newsThumb') : {})}
              alt=""
              width={72}
              height={72}
              decoding="async"
              className={logo ? 'h-full w-full bg-white object-contain p-1.5' : 'h-full w-full object-cover'}
              data-producer-logo={logo ? true : undefined}
            />
          </div>
        </div>

        <div aria-hidden="true" className="h-12 md:hidden" />

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="lz-producer-kicker">{locale === 'en' ? 'Field partner' : locale === 'nl' ? 'Partner op het terrein' : 'Partenaire de terrain'}</p>
            <h1 id={overviewAnchor ? "producer-overview" : undefined} tabIndex={overviewAnchor ? -1 : undefined} className={`${typo.heroTitle} md:text-4xl lg:text-5xl`}>{editorialIdentity?.shortName || name}</h1>

            {displayTagline && <p className={`mt-1.5 ${typo.heroSubtitle}`}>{displayTagline}</p>}

            {emotionalStatement && (
              <p className={`lz-producer-statement mt-2.5 ${typo.heroStatement}`}>{emotionalStatement}</p>
            )}

            <div className="lz-producer-locations mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1">
              {fieldLocation && (
                <span className={`inline-flex items-center gap-1 ${typo.heroMeta}`}>
                  {getLocationFlag(locations?.field) && (
                    <span aria-hidden="true">{getLocationFlag(locations?.field)}</span>
                  )}
                  <span>{fieldLocation}</span>
                </span>
              )}
              {showEuropean && (
                <span className={`inline-flex items-center gap-1 ${typo.heroMetaMuted}`}>
                  {getLocationFlag(locations?.european) && (
                    <span aria-hidden="true">{getLocationFlag(locations?.european)}</span>
                  )}
                  <span>{europeanLocation}</span>
                </span>
              )}
            </div>

            {trustLine && <p className={`lz-producer-mobile-trust mt-2 ${typo.heroTrust}`}>{trustLine}</p>}

            {editorialIdentity?.foundedYear && (
              <p className={`lz-producer-year ${isTrilogy ? 'lz-partner-handheld' : ''}`}>
                {locale === 'en' ? 'Since' : locale === 'nl' ? 'Sinds' : 'Depuis'} {editorialIdentity.foundedYear}
              </p>
            )}

            {isTrilogy && <p className="lz-partner-desktop lz-producer-year">{chronology}</p>}
            {displayPartnerType && (
              <p className={`mt-1 ${typo.heroPartnerType}`}>{displayPartnerType}</p>
            )}

            {hasProjects && (
              <a className="lz-producer-hero-action" href="#producer-projects">
                {locale === 'en' ? 'Explore their projects' : locale === 'nl' ? 'Bekijk hun projecten' : 'Découvrir leurs projets'}
                <ArrowDown size={16} aria-hidden />
              </a>
            )}
            {featuredProject ? (
              <Link
                href={featuredProject.href}
                className="lz-producer-mobile-featured mt-4 inline-flex min-h-11 max-w-full items-center gap-2 rounded-lg border border-lime-400/25 bg-lime-400/10 px-3 py-2 text-sm font-semibold text-lime-300 hover:bg-lime-400/20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300"
              >
                <span>{locale === 'fr' ? 'Projet' : 'Project'} : {featuredProject.name}</span>
                <span aria-hidden="true">→</span>
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  )
}
