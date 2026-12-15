'use client'
import { useLocale } from 'next-intl'
import { SpeciesFieldPlate } from '@/components/lisiaro/species-field-plate'
import type { SpeciesContext } from '@/types/species'
import { SpeciesCarnet } from './species-desktop-carnet'
import { getSpeciesReading } from './species-reading'
import { SpeciesHero } from './species-hero'
import { getSpeciesHabitatTone } from './species-habitat-tone'
import habitatStyles from './species-habitat-tone.module.css'
import detailStyles from './species-editorial.module.css'
import { SpeciesWhyItMatters } from './species-why-it-matters'
import { SpeciesQuickStats } from './species-quick-stats'
import { SpeciesKnowledgeSection } from './species-knowledge-section'
import { SpeciesProjectsZone } from './species-projects-zone'
import { SpeciesLinkedSpecies } from './species-linked-species'
import { SpeciesLinkedProducts, type SpeciesLinkedProducerData } from './species-linked-products'
import type { LinkedProject } from './species-linked-projects'
import type { SpeciesLinkedPartnerData } from './species-linked-partners'

interface SpeciesDetailClientProps {
  species: SpeciesContext
  editorial?: boolean
  linkedProjects: LinkedProject[]
  linkedProducers: SpeciesLinkedProducerData[]
  linkedPartners: SpeciesLinkedPartnerData[]
}

export function SpeciesDetailClient({ species, editorial = false, linkedProjects, linkedProducers, linkedPartners }: SpeciesDetailClientProps) {

  const locale = useLocale()
  const habitatTone = getSpeciesHabitatTone(species)
  const reading = editorial ? getSpeciesReading(species, locale) : null

  return (
    <div className={editorial ? `pb-12 ${detailStyles.editorial}` : 'pb-12'} data-species-desktop-edition={editorial || undefined}>

      {/* 1. Hero naturaliste */}
      <div className={habitatStyles.hero} data-habitat-tone={habitatTone}>
        <SpeciesHero species={species} editorial={editorial} reading={reading} />
        {habitatTone && <div aria-hidden='true' className={habitatStyles.edge} data-habitat-edge />}
      </div>

      {reading ? <SpeciesCarnet species={species} reading={reading} projects={linkedProjects} partners={linkedPartners} locale={locale}>
        <SpeciesLinkedSpecies linkedProjects={linkedProjects} currentSpeciesId={species.id} desktop />
        <SpeciesLinkedProducts producers={linkedProducers} />
      </SpeciesCarnet> : <div data-lz-species-reading className={`mt-6 ${detailStyles.content}`}>

        {/* 2. Rôle dans le vivant */}
        <div className={detailStyles.role}><SpeciesWhyItMatters species={species} /></div>

        <SpeciesFieldPlate latin={species.scientific_name} locale={locale} />

        {/* 3. Repères biologiques */}
        <div className={`mt-10 ${detailStyles.stats}`}>
          <SpeciesQuickStats species={species} />
        </div>

        {/* 4. Explorer son rôle */}
        <div className={`mt-12 ${detailStyles.knowledge}`}>
          <SpeciesKnowledgeSection species={species} editorial={editorial} />
        </div>

        {/* 5. Liens avec les projets */}
        <div className={`mt-14 ${detailStyles.network}`}>
          <SpeciesProjectsZone linkedProjects={linkedProjects} linkedPartners={linkedPartners} />
        </div>

        {/* 6. Dans le même écosystème */}
        <div className={`mt-14 ${detailStyles.network}`}>
          <SpeciesLinkedSpecies linkedProjects={linkedProjects} currentSpeciesId={species.id} />
        </div>


        {/* 7. Savoir-faire partenaire */}
        <div className={`mt-16 ${detailStyles.network}`}>
          <SpeciesLinkedProducts producers={linkedProducers} />
        </div>

        {/* 8. Sources & limites */}
        <section className={`mt-16 border-t border-white/5 px-5 pb-8 pt-6 ${detailStyles.limits}`}>
          <p className='mb-2 text-[10px] font-black uppercase tracking-[0.14em] text-white/25'>
            Sources & limites
          </p>
          <p className='text-xs leading-relaxed text-white/35'>
            Cette fiche aide à comprendre une espèce et ses liens avec des projets documentés dans
            l&apos;app. Elle ne constitue pas une preuve de protection de l&apos;espèce.
          </p>
        </section>

      </div>}
    </div>
  )
}
