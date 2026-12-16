'use client'

import type { ExperienceSlot } from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'
import { cn } from '@/lib/utils'
import { Radio, RadioGroup } from '@make-the-change/core/ui'
import { useLocale } from 'next-intl'
import { impactCopy, sampleDate } from '@/components/currency/impact-credit-copy'

type ExperienceSlotPickerProps = {
  slots: ExperienceSlot[]
  selectedSlotId: string | null
  onSelect: (slotId: string) => void
}

export function ExperienceSlotPicker({ slots, selectedSlotId, onSelect }: ExperienceSlotPickerProps) {
  const locale = useLocale()
  const available = slots.filter(slot => slot.status !== 'full')
  const t = impactCopy(locale)
  if (!available.length) return <p>{t.unavailable}</p>
  return (
    <section>
      <h2 data-experience-slot-heading className="text-base font-black text-white">
        {t.date}
      </h2>
      <RadioGroup
        data-experience-slot-group
        value={selectedSlotId ?? ''}
        onValueChange={(value) => {
          if (typeof value === 'string') onSelect(value)
        }}
        aria-label={t.date}
        className="mt-3 flex flex-col gap-2"
      >
        {available.map((slot) => (
          <SlotCard
            key={slot.id}
            slot={slot}
            locale={locale}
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
  locale,
}: {
  slot: ExperienceSlot
  isSelected: boolean
  locale: string
}) {
  const { date, time } = sampleDate(slot, locale)

  return (
    <label
      data-experience-slot="example"
      data-experience-selected={isSelected || undefined}
      className={cn(
        'flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 transition-colors',
        isSelected
          ? 'border-lime-300/40 bg-lime-300/[0.06]'
          : 'border-white/[0.08] bg-white/[0.03]',
      )}
    >
      <Radio
        value={slot.id}
        aria-label={`${date} ${time}`}
        className="sr-only"
      />
      <i aria-hidden className="lz-experience-radio-dot" />
      <div className="flex flex-col gap-0.5">
        <span className="text-[14px] font-black text-white">{date}</span>
        <span className="text-[12px] font-medium text-white/55">{time}</span>
      </div>
    </label>
  )
}
