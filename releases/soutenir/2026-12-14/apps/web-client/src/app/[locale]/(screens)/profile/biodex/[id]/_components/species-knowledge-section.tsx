'use client'
import { useState } from 'react'
import { ChevronUp } from 'lucide-react'
import { MobileSheet } from '@/components/ui/mobile-sheet'
import type { SpeciesContext } from '@/types/species'
import styles from './species-editorial.module.css'

function isSimpleHabitat(habitat: string): boolean {
  return !habitat.includes('(Z')
}

function simplifyThreat(threat: string): string {
  const idx = threat.indexOf(' (')
  return idx > 0 ? threat.slice(0, idx) : threat
}

interface SpeciesKnowledgeSectionProps {
  species: SpeciesContext
  editorial?: boolean
}

export function SpeciesKnowledgeSection({ species, editorial = false }: SpeciesKnowledgeSectionProps) {
  const [habitatSheetOpen, setHabitatSheetOpen] = useState(false)
  const [threatsSheetOpen, setThreatsSheetOpen] = useState(false)

  const allHabitats = species.habitat ?? []
  const simpleHabitats = allHabitats.filter(isSimpleHabitat)
  const technicalHabitats = allHabitats.filter((h) => !isSimpleHabitat(h))
  const mainHabitat = simpleHabitats[0] ?? allHabitats[0] ?? null
  const secondaryHabitats = simpleHabitats.slice(1)

  const allThreats = species.threats ?? []
  const visibleThreats = allThreats.slice(0, 3).map(simplifyThreat)
  const hasMoreThreats = allThreats.length > 3

  return (
    <>
      <section className='mx-5 space-y-8'>
        <h2 className='text-[11px] font-black uppercase tracking-[0.16em] text-white/35'>
          Explorer son rôle
        </h2>

        {/* Où elle vit */}
        <div className='space-y-3'>
          <p className='text-sm font-bold text-white/80'>Où elle vit</p>
          {mainHabitat ? (
            <>
              <p className='text-sm leading-relaxed text-white/60'>{mainHabitat}</p>
              {secondaryHabitats.length > 0 && (
                <p className='text-xs text-white/30'>{secondaryHabitats.join(' · ')}</p>
              )}
              {technicalHabitats.length > 0 && (
                <button
                  type='button'
                  onClick={() => setHabitatSheetOpen(true)}
                  data-species-mobile-sheet-launcher
                  className='flex items-center gap-1 text-xs font-semibold text-white/40 transition-colors active:text-white/60'
                >
                  Zones documentées
                  <ChevronUp className='h-3 w-3' aria-hidden='true' />
                </button>
              )}
              {editorial && technicalHabitats.length > 0 && (
                <details className={styles.disclosure}>
                  <summary>Zones documentées</summary>
                  <ul>{technicalHabitats.map((habitat, i) => <li key={i}>{habitat}</li>)}</ul>
                </details>
              )}
            </>
          ) : (
            <p className='text-xs text-white/35'>Habitat à documenter avec le partenaire.</p>
          )}
        </div>

        <div className='h-px bg-white/[0.06]' />

        {/* Ce qui la fragilise */}
        <div className='space-y-3'>
          <p className='text-sm font-bold text-white/80'>Ce qui la fragilise</p>
          {allThreats.length > 0 ? (
            <>
              <p className='text-sm leading-relaxed text-white/60'>
                Son équilibre dépend de la qualité de son habitat et des ressources disponibles dans
                son milieu.
              </p>
              <p className='text-xs text-white/35'>
                {visibleThreats.join(' · ')}
                {hasMoreThreats && '…'}
              </p>
              <button
                type='button'
                onClick={() => setThreatsSheetOpen(true)}
                data-species-mobile-sheet-launcher
                className='flex items-center gap-1 text-xs font-semibold text-white/40 transition-colors active:text-white/60'
              >
                Voir les fragilités
                <ChevronUp className='h-3 w-3' aria-hidden='true' />
              </button>
              {editorial && (
                <details className={styles.disclosure}>
                  <summary>Voir les fragilités</summary>
                  <ul>{allThreats.map((threat, i) => <li key={i}>{threat}</li>)}</ul>
                  <p>Les niveaux de pression locaux restent à confirmer. Ces données sont indicatives.</p>
                </details>
              )}
            </>
          ) : (
            <p className='text-xs text-white/35'>
              Fragilités à documenter avec le partenaire et les données terrain.
            </p>
          )}
        </div>
      </section>

      {/* MobileSheet — Zones documentées */}
      <MobileSheet
        isOpen={habitatSheetOpen}
        onClose={() => setHabitatSheetOpen(false)}
        title='Zones documentées'
      >
        <div className='space-y-4 pb-2 pt-1'>
          <div className='space-y-2'>
            {technicalHabitats.map((h, i) => (
              <div
                key={i}
                className='rounded-xl border border-white/8 bg-white/[0.04] px-3 py-2.5 text-sm text-white/65'
              >
                {h}
              </div>
            ))}
          </div>
          <p className='text-xs leading-relaxed text-white/30'>
            Ces zones décrivent des contextes écologiques possibles. Les données locales du projet
            restent à documenter avec le partenaire.
          </p>
        </div>
      </MobileSheet>

      {/* MobileSheet — Fragilités */}
      <MobileSheet
        isOpen={threatsSheetOpen}
        onClose={() => setThreatsSheetOpen(false)}
        title='Ce qui la fragilise'
      >
        <div className='space-y-4 pb-2 pt-1'>
          <div className='space-y-2'>
            {allThreats.map((t, i) => (
              <div
                key={i}
                className='rounded-xl border border-orange-500/15 bg-orange-500/5 px-3 py-2.5 text-sm text-white/65'
              >
                {t}
              </div>
            ))}
          </div>
          <p className='text-xs leading-relaxed text-white/30'>
            Les niveaux de pression locaux doivent être confirmés avec le partenaire ou une source
            scientifique identifiable. Ces données sont indicatives.
          </p>
        </div>
      </MobileSheet>
    </>
  )
}
