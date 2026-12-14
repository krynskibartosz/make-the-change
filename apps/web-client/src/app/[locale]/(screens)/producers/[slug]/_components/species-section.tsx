'use client'

import { getBiodexPortrait } from '@/lib/images/biodex-portrait'
import { Link } from '@/i18n/navigation'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import { Leaf } from 'lucide-react'
import type { ProducerSpecies } from '../producer-detail-data'
import { producerTypography as typo } from './producer-typography'



function getSpeciesImage(entry: ProducerSpecies): string {
  return getBiodexPortrait(entry.id)?.thumbnail ?? entry.image
}

function isKeySpecies(rarity: string): boolean {
  return rarity?.toUpperCase() === 'LÉGENDAIRE'
}

type SpeciesSectionProps = {
  species: ProducerSpecies[]
  desktopTitle?: string
  title?: string
  subtitle?: string
}

export function SpeciesSection({
  species,
  title = 'Espèces liées au projet',
  desktopTitle,
  subtitle,
}: SpeciesSectionProps) {
  if (species.length === 0) return null

  const sectionSubtitle =
    subtitle ??
    (species.length === 1
      ? "1 espèce pour comprendre l'écosystème du projet"
      : `${species.length} espèces pour comprendre l'écosystème du projet`)

  const keySpecies = species.find((s) => isKeySpecies(s.rarity)) ?? null
  const otherSpecies = keySpecies ? species.filter((s) => s.id !== keySpecies.id) : species

  return (
    <section>
      <div className="px-4">
        <h2 className={typo.sectionTitle}>{desktopTitle ? <><span className="lz-partner-handheld">{title}</span><span className="lz-partner-desktop">{desktopTitle}</span></> : title}</h2>
        <p className={`mt-1 ${typo.sectionSubtitle}`}>{sectionSubtitle}</p>
        <p className="lz-partner-desktop lz-partner-note">Repères pour comprendre les milieux des projets, pas un inventaire d’observations.</p>
      </div>

      {/* Carte espèce clé */}
      {keySpecies ? (
        <div className="mt-4 px-4">
          <Link href={`/profile/biodex/${encodeURIComponent(keySpecies.id)}`} aria-label={keySpecies.name} data-producer-species-link="featured" className="flex items-center gap-3 rounded-2xl border border-lime-400/20 bg-white/[0.04] p-3 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
            <div className="h-[88px] w-[88px] shrink-0 overflow-hidden rounded-xl bg-white/[0.06]">
              <img
                src={getSpeciesImage(keySpecies)}
                {...photoSrcSet(getSpeciesImage(keySpecies), 'newsThumb')}
                loading="lazy"
                decoding="async"
                alt=""
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <p data-producer-species-name className="text-[15px] font-black leading-tight text-white">{keySpecies.name}</p>
              {keySpecies.role ? (
                <p className="mt-0.5 text-[13px] text-lime-400/80">{keySpecies.role}</p>
              ) : null}
              <span className="lz-partner-handheld mt-2 inline-flex rounded-full bg-lime-300/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wide text-lime-300">
                ESPÈCE CLÉ
              </span>
              <div className="lz-partner-handheld mt-2 flex items-center gap-1">
                <Leaf className="h-3 w-3 shrink-0 text-white/30" />
                <p className="text-[11px] text-white/35">Espèce liée au projet</p>
              </div>
            </div>
          </Link>
        </div>
      ) : null}

      {/* Autres espèces */}
      {otherSpecies.length > 0 ? (
        <div className="mt-4">
          {keySpecies ? (
            <p className="mb-3 px-4 text-[10px] font-bold uppercase tracking-[0.14em] text-white/35">
              Autres espèces associées
            </p>
          ) : null}
          <ul
            className="flex snap-x gap-3 overflow-x-auto px-4 scroll-pl-4 pb-1 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden m-0 list-none"
            data-producer-grid="species"
              aria-label="Espèces associées au partenaire"
          >
            {otherSpecies.map((entry) => (
              <li key={entry.id} className="w-[80px] shrink-0 snap-start">
                <Link href={`/profile/biodex/${encodeURIComponent(entry.id)}`} data-producer-species-link="tile" className="flex flex-col rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary">
                  <div className="h-[80px] w-[80px] overflow-hidden rounded-xl bg-white/[0.04]">
                    <img
                      src={getSpeciesImage(entry)}
                      {...photoSrcSet(getSpeciesImage(entry), 'newsThumb')}
                      loading="lazy"
                      decoding="async"
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p data-producer-species-name className="mt-1.5 line-clamp-2 text-center text-[11px] font-semibold leading-snug text-white/55">
                    {entry.name}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  )
}
