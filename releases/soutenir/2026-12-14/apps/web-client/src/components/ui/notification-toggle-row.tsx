'use client'

import { useId } from 'react'

export function NotificationToggleRow({ label, description, checked, onCheckedChange, busy = false }: {
  label: string
  description?: string
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  busy?: boolean
}) {
  const id = useId()
  return (
    <div className="flex items-center justify-between gap-4 px-4 py-3 sm:px-5">
      <div className="min-w-0 flex-1">
        <p id={id} className="text-sm font-semibold text-foreground">{label}</p>
        {description && <p id={id + '-detail'} className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>}
      </div>
      <button
        type="button" role="switch" aria-checked={checked} aria-labelledby={id}
        aria-describedby={description ? id + '-detail' : undefined}
        aria-disabled={busy || undefined}
        onClick={() => { if (!busy) onCheckedChange(!checked) }}
        className="grid min-h-11 min-w-11 shrink-0 place-items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <span aria-hidden="true" className={`relative block h-6 w-11 rounded-full border ${checked ? 'border-primary bg-primary' : 'border-border bg-muted'}`}>
          <span className={`absolute top-0.5 size-[18px] rounded-full border border-border bg-background shadow-sm ${checked ? 'right-0.5' : 'left-0.5'}`} />
        </span>
      </button>
    </div>
  )
}
