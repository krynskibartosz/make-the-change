'use client'

import { useEffect, useRef, useState } from 'react'
import { Link } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { formatCompact } from '@/lib/formatters'
import { CurrencyIcon } from '@/components/currency'

export function ImpactCreditsFloatingBadge({ impactCredits }: { impactCredits: number }) {
  const [visible, setVisible] = useState(false)
  const sentinelRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => setVisible(!entry!.isIntersecting),
      { threshold: 0 },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div data-mtc-mobile-credit-dock className="contents">
      {/* Sentinel — placed after intro. When it exits viewport, badge appears. */}
      <div ref={sentinelRef} aria-hidden="true" className="pointer-events-none h-0" />

      <Link
        href="/advantages/balance"
        prefetch={false}
        aria-label={`Solde : ${impactCredits} Crédits Impact`}
        className={cn(
          'fixed bottom-[calc(env(safe-area-inset-bottom)+5.5rem)] left-1/2 z-50 flex h-9 -translate-x-1/2 items-center gap-1.5 rounded-full border lisiaro-header-credits px-3 transition-all duration-300',
          visible ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
      >
        <CurrencyIcon kind="impactCredits" className="h-3.5 w-3.5" />
        <span className="text-xs font-semibold tabular-nums">
          {formatCompact(impactCredits)}
        </span>
      </Link>
    </div>
  )
}
