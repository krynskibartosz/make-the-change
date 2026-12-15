'use client'

/**
 * [ACTUEL_CODE] [SOURCE_PROTOTYPE]
 * Section Mission - "Pourquoi ils existent"
 *
 * Pattern: progressive disclosure
 * - Page = sommaire éditorial scannable (numéro + titre + chevron)
 * - Tap = bottom sheet d'approfondissement (description + keyPoints + whyItMatters)
 */

import { ChevronUp } from 'lucide-react'
import { useState } from 'react'
import { useLocale } from 'next-intl'
import './partner-sheets.css'
import { partnerSheetWords } from './partner-sheet-copy'
import type { MissionPillar } from '@/app/[locale]/(site)/producers/_features/mock-producers'
import { MobileSheet } from '@/components/ui/mobile-sheet'
import { producerTypography as typo } from './producer-typography'

type MissionSectionProps = {
  partnerName: string
  pillars?: MissionPillar[]
  subtitle?: string
}

export function MissionSection({ partnerName, pillars, subtitle }: MissionSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null)
  const copy = partnerSheetWords(useLocale())

  if (!pillars || pillars.length === 0) return null

  const MAX_MISSION_PILLARS = 3
  const displayPillars = pillars.slice(0, MAX_MISSION_PILLARS)
  const activePillar = openIndex !== null ? displayPillars[openIndex] : null

  return (
    <>
      <section className="px-4">
        {/* En-tête section */}
        <h2 className={typo.sectionTitle}>Pourquoi ils existent</h2>
        {subtitle && <p className={`mt-1.5 mb-3 ${typo.sectionSubtitle}`}>{subtitle}</p>}

        {/* Liste sommaire — scannable */}
        <div className="flex flex-col">
          {displayPillars.map((pillar, index) => (
            <button
              key={index}
              type="button"
              aria-haspopup="dialog"
              onClick={() => setOpenIndex(index)}
              className={`flex w-full items-center gap-3 rounded-lg px-2 py-3.5 -mx-2 text-left transition-all active:bg-white/[0.04] active:opacity-70 ${
                index < displayPillars.length - 1 ? 'border-b border-white/[0.10]' : ''
              }`}
            >
              {/* Numéro inline */}
              <span className={`w-6 shrink-0 self-start pt-0.5 ${typo.listNumber}`}>
                {String(index + 1).padStart(2, '0')}
              </span>

              {/* Titre + description preview */}
              <div className="min-w-0 flex-1">
                <p data-producer-card-title className={typo.listTitle}>{pillar.title}</p>
                {pillar.description && (
                  <p className="mt-1 line-clamp-2 text-[13px] leading-snug text-white/45">
                    {pillar.description}
                  </p>
                )}
              </div>

              {/* Chevron affordance */}
              <ChevronUp className="h-3.5 w-3.5 shrink-0 self-start mt-0.5 text-white/25" />
            </button>
          ))}
        </div>
      </section>

      {/* Bottom sheet — approfondissement */}
      <MobileSheet
        isOpen={openIndex !== null}
        onClose={() => setOpenIndex(null)}
        title={activePillar?.title}
        partner={{ kind: 'mission', label: openIndex === null ? copy.mission : `${copy.mission} · ${String(openIndex + 1).padStart(2, '0')}`, close: copy.close }}
      >
        {activePillar && (
          <div>
            <p className="lz-partner-sheet-source">{partnerName}</p>
            <p className="lz-partner-sheet-lead">{activePillar.description}</p>
            {activePillar.sourceLabel && activePillar.sourceLabel !== partnerName && (
              <p className="lz-partner-sheet-source">{activePillar.sourceLabel}</p>
            )}
            {activePillar.keyPoints && activePillar.keyPoints.length > 0 && (
              <section className="lz-partner-sheet-section">
                <h3>{copy.highlights}</h3>
                <ul className="lz-partner-sheet-list">
                  {activePillar.keyPoints.map((point, i) => <li key={i}>{point}</li>)}
                </ul>
              </section>
            )}
            {activePillar.whyItMatters && (
              <section className="lz-partner-sheet-section">
                <h3>{copy.relevance}</h3>
                <p>{activePillar.whyItMatters}</p>
              </section>
            )}
          </div>
        )}
      </MobileSheet>
    </>
  )
}
