'use client'

import type { ExperienceSlot } from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'
import { cn } from '@/lib/utils'
import { Radio, RadioGroup } from '@make-the-change/core/ui'
import { useLocale } from 'next-intl'

type ExperienceSlotPickerProps = {
  slots: ExperienceSlot[]
  selectedSlotId: string | null
  onSelect: (slotId: string) => void
}

export function ExperienceSlotPicker({ slots, selectedSlotId, onSelect }: ExperienceSlotPickerProps) {
  const locale = useLocale()
  const availableCount = slots.filter(slot => slot.status !== 'full').length
  const trials = locale === 'en' ? (availableCount === 1 ? 'trial time' : 'trial times') : locale === 'nl' ? (availableCount === 1 ? 'proeftijd' : 'proeftijden') : (availableCount === 1 ? 'créneau d’essai' : 'créneaux d’essai')
  const heading = locale === 'en' ? 'Choose a time' : locale === 'nl' ? 'Kies een tijdstip' : 'Choisir un créneau'
  return (
    <section>
      <h2 data-experience-slot-heading className="text-base font-black text-white">
        {heading}
        <span data-adv-legacy className="ml-2 text-[13px] font-medium text-white/35">
          {availableCount} disponible{availableCount > 1 ? 's' : ''}
        </span>
        <span data-adv-desktop>{availableCount} {trials}</span>
      </h2>
      <RadioGroup
        data-experience-slot-group
        value={selectedSlotId ?? ''}
        onValueChange={(value) => {
          if (typeof value === 'string') onSelect(value)
        }}
        aria-label="Créneaux disponibles"
        className="mt-3 flex flex-col gap-2"
      >
        {slots.map((slot) => (
          <SlotCard
            key={slot.id}
            slot={slot}
            isSelected={selectedSlotId === slot.id}
          />
        ))}
      </RadioGroup>
    </section>
  )
}

function SlotCard({
  slot,
  isSelected,
}: {
  slot: ExperienceSlot
  isSelected: boolean
}) {
  const isFull = slot.status === 'full'

  return (
    <label
      data-experience-slot={slot.status}
      data-experience-selected={isSelected || undefined}
      className={cn(
        'flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 transition-colors',
        isFull && 'pointer-events-none opacity-40',
        isSelected
          ? 'border-lime-300/40 bg-lime-300/[0.06]'
          : 'border-white/[0.08] bg-white/[0.03]',
      )}
    >
      <Radio
        value={slot.id}
        disabled={isFull}
        aria-label={`${slot.dateLabel} ${slot.timeLabel}`}
        className="sr-only"
      />
      <i aria-hidden className="lz-experience-radio-dot" />
      <div className="flex flex-col gap-0.5">
        <span className="text-[14px] font-black text-white">{slot.dateLabel}</span>
        <span className="text-[12px] font-medium text-white/55">{slot.timeLabel}</span>
      </div>
      <CapacityBadge slot={slot} />
    </label>
  )
}

function CapacityBadge({ slot }: { slot: ExperienceSlot }) {
  if (slot.status === 'full') {
    return <span data-experience-capacity className="text-[12px] font-medium text-white/30">Complet</span>
  }
  if (slot.status === 'almost_full') {
    return (
      <span data-adv-legacy data-experience-capacity className="rounded-full border border-amber-300/20 bg-amber-300/10 px-2.5 py-1 text-[11px] font-black text-amber-300">
        Dernière place !
      </span>
    )
  }
  if (slot.remainingSpots <= slot.totalSpots * 0.5) {
    return (
      <span data-adv-legacy data-experience-capacity className="text-[12px] font-medium text-white/45">
        {slot.remainingSpots} places
      </span>
    )
  }
  return null
}
