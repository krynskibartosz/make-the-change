'use client'

import {
  Activity,
  Award,
  BadgeCheck,
  Bike,
  Building,
  Camera,
  ChevronUp,
  Droplet,
  FlaskConical,
  GraduationCap,
  Hammer,
  Hand,
  Handshake,
  Heart,
  HeartHandshake,
  Hexagon,
  Leaf,
  type LucideIcon,
  MapPin,
  Minimize2,
  Package,
  Route,
  Shield,
  Ship,
  Sprout,
  TreePine,
  Truck,
  Users,
  Waves,
} from 'lucide-react'
import { useState } from 'react'
import { useLocale } from 'next-intl'
import './partner-sheets.css'
import { partnerSheetWords } from './partner-sheet-copy'
import type { ProofCard } from '@/app/[locale]/(site)/producers/_features/mock-producers'
import { MobileSheet } from '@/components/ui/mobile-sheet'
import { producerTypography as typo } from './producer-typography'
import { primaryContext } from './proof-card-context'

const iconMap: Record<string, LucideIcon> = {
  Ship,
  BadgeCheck,
  Users,
  MapPin,
  Route,
  Hexagon,
  Award,
  Building,
  GraduationCap,
  Droplet,
  Truck,
  Handshake,
  Shield,
  Package,
  TreePine,
  Heart,
  Hammer,
  HeartHandshake,
  Hand,
  Bike,
  FlaskConical,
  Minimize: Minimize2,
  Minimize2,
  Leaf,
  Camera,
  Activity,
  Waves,
  Sprout,
}

const cardStyle = {
  border: 'border-l-white/15',
  cardBg: 'bg-white/[3%]',
  icon: 'text-teal-400/60',
  label: 'text-white/50',
}

const GROUP_ORDER: ProofCard['proofType'][] = ['certification', 'field_operation', 'method', 'partner', 'location', 'other']

// Sélectionne 3 repères primaires: certification > field_operation > method, puis complétion
function selectPrimaryProofs(cards: ProofCard[]): ProofCard[] {
  const PRIORITY_TYPES: ProofCard['proofType'][] = ['certification', 'field_operation', 'method']
  const usedLabels = new Set<string>()
  const picks: ProofCard[] = []

  for (const type of PRIORITY_TYPES) {
    if (picks.length >= 3) break
    const found = cards.find((c) => c.proofType === type && !usedLabels.has(c.label))
    if (found) {
      picks.push(found)
      usedLabels.add(found.label)
    }
  }

  for (const card of cards) {
    if (picks.length >= 3) break
    if (!usedLabels.has(card.label)) {
      picks.push(card)
      usedLabels.add(card.label)
    }
  }

  return picks
}

function groupAllProofs(
  cards: ProofCard[],
): Array<{ type: ProofCard['proofType']; items: ProofCard[] }> {
  const map = new Map<ProofCard['proofType'], ProofCard[]>()
  for (const card of cards) {
    const t = card.proofType ?? 'other'
    if (!map.has(t)) map.set(t, [])
    map.get(t)!.push(card)
  }
  return GROUP_ORDER.filter((t) => map.has(t)).map((t) => ({
    type: t,
    items: map.get(t)!,
  }))
}

type ProofGridProps = {
  partnerSlug: string | null
  partnerName: string
  cards?: ProofCard[]
  heading?: string
}

export function ProofGrid({ cards, heading, partnerSlug, partnerName }: ProofGridProps) {
  const [openLabel, setOpenLabel] = useState<string | null>(null)
  const [allProofsOpen, setAllProofsOpen] = useState(false)
  const copy = partnerSheetWords(useLocale())

  if (!cards || cards.length === 0) return null

  const primaryProofs = selectPrimaryProofs(cards)
  const primaryLabelSet = new Set(primaryProofs.map((c) => c.label))

  const allSecondary = cards
    .filter((c) => !primaryLabelSet.has(c.label))
    .filter((c) => c.value !== 'À confirmer')

  const PREVIEW_COUNT = 4
  const previewLabels = allSecondary.slice(0, PREVIEW_COUNT).map((c) => c.label)
  const remainingCount = allSecondary.length - PREVIEW_COUNT

  const groupedSecondary = groupAllProofs(allSecondary)

  const activeCard = openLabel ? primaryProofs.find((c) => c.label === openLabel) : null
  const context = openLabel ? primaryContext[openLabel] : undefined
  const activeContext = context?.trilogyKind && partnerSlug !== 'trilogy-ocean-restoration' ? undefined : context
  const sourceKind = activeContext?.trilogyKind
  const detail = activeContext?.body || activeCard?.detail || activeCard?.value
  const notes = activeContext?.notes ?? activeCard?.notes
  const caution = activeContext?.caution ?? activeCard?.caution

  return (
    <>
      <section className="px-4">
        {primaryProofs.length > 0 && (
          <div className={allSecondary.length > 0 ? 'mb-5' : ''}>
            <h2 className={typo.sectionTitle}>{heading ?? 'Comment ils travaillent'}</h2>
            <p className={`mt-1.5 mb-4 ${typo.sectionSubtitle}`}>
              Certifications, présence terrain et savoir-faire.
            </p>

            <div className="space-y-2">
              {primaryProofs.map((card, index) => {
                const Icon = iconMap[card.icon] || BadgeCheck

                return (
                  <button
                    key={index}
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setOpenLabel(card.label)}
                    className={`flex w-full items-center gap-3 rounded-xl border border-white/[0.06] border-l-[3px] ${cardStyle.border} ${cardStyle.cardBg} px-3 py-3 text-left transition-opacity active:opacity-60`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${cardStyle.icon}`} />

                    <div className="min-w-0 flex-1">
                      <p data-producer-card-title className={typo.cardTitle}>{card.label}</p>
                      {card.value && (
                        <p className={`mt-1 text-[13px] font-semibold leading-snug ${cardStyle.label}`}>
                          {card.value}
                        </p>
                      )}
                    </div>

                    <ChevronUp className="h-3.5 w-3.5 shrink-0 text-white/20" />
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {allSecondary.length > 0 && (
          <div>
            <h3 className="mb-2 text-[13px] font-semibold text-white/50">
              Autres repères
            </h3>
            {previewLabels.length > 0 && (
              <p className="mb-3 text-[12px] leading-relaxed text-white/38">
                {previewLabels.join(' · ')}
                {remainingCount > 0 && ` · +${remainingCount} autres`}
              </p>
            )}
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setAllProofsOpen(true)}
              className="flex items-center gap-1 text-[13px] font-semibold text-white/55 transition-opacity active:opacity-60"
            >
              {copy.groupTrigger}
              <ChevronUp className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </section>

      {/* Bottom sheet — repère primaire détaillé */}
      <MobileSheet
        isOpen={openLabel !== null}
        onClose={() => setOpenLabel(null)}
        title={activeCard?.label}
        partner={{ kind: 'proof', label: copy.proof, close: copy.close }}
      >
        {activeCard && (
          <div>
            {sourceKind && <p className="lz-partner-sheet-source">{copy.source} {partnerName}</p>}
            {detail && <p className="lz-partner-sheet-lead">{detail}</p>}
            {!detail && !caution && !notes?.length && <p>{copy.empty}</p>}
            {caution && (
              <aside className="lz-partner-sheet-caution">
                <h3>{copy.caution}</h3>
                <p>{caution}</p>
              </aside>
            )}
            {notes && notes.length > 0 && (
              <section className="lz-partner-sheet-section">
                <h3>{sourceKind ? copy[sourceKind] : copy.notes}</h3>
                <ul className="lz-partner-sheet-list">
                  {notes.map((note, i) => <li key={i}>{note}</li>)}
                </ul>
              </section>
            )}
          </div>
        )}
      </MobileSheet>

      {/* Bottom sheet — repères complémentaires groupés par catégorie */}
      <MobileSheet
        isOpen={allProofsOpen}
        onClose={() => setAllProofsOpen(false)}
        title={copy.group}
        partner={{ kind: 'group', label: copy.proof, close: copy.close }}
      >
        <aside className="lz-partner-sheet-caution">
          <h3>{copy.caution}</h3>
          <p>{copy.groupLimit}</p>
        </aside>
        {groupedSecondary.map((group) => (
          <section key={group.type} className="lz-partner-sheet-section">
            <h3>{group.type === 'method' ? copy.methods : copy[group.type]}</h3>
            <ul className="lz-partner-sheet-list">
              {group.items.map((card, i) => (
                <li key={i}>
                  <p>{card.label}</p>
                  {card.value && card.value !== 'À confirmer' && <p>{card.value}</p>}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </MobileSheet>
    </>
  )
}
