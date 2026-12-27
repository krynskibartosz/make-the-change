'use client'

import { ChevronLeft } from 'lucide-react'
import '../contributions-desktop.css'
import type { PropsWithChildren, ReactNode } from 'react'
import { useEffect } from 'react'
import { useRestoreSupportPosition } from './history-support-link'
import { useRouter } from '@/i18n/navigation'

type ContributionsShellProps = PropsWithChildren<{
  title?: string
  desktop?: ReactNode
}>

export function ContributionsShell({ title = 'Historique', children, desktop }: ContributionsShellProps) {
  const router = useRouter()
  useRestoreSupportPosition()

  const handleBack = () => {
    if (typeof window !== 'undefined' && window.history.length > 1) {
      router.back()
      return
    }
    router.push('/profile')
  }

  useEffect(() => {
    // Hide mobile bottom nav when shell is active
    const bottomNav = document.getElementById('mobile-bottom-nav')
    if (bottomNav) {
      bottomNav.style.display = 'none'
    }

    return () => {
      // Restore mobile bottom nav when shell is unmounted
      if (bottomNav) {
        bottomNav.style.display = ''
      }
    }
  }, [])

  return (
    <div data-lisiaro-contributions data-lz-history-enhanced={desktop ? true : undefined} className="fixed inset-0 z-50 flex h-[100dvh] w-full flex-col overflow-x-hidden overflow-y-auto overscroll-y-contain bg-background pb-12 text-foreground scrollbar-gutter-stable">
      {/* Halo lumineux */}
      <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-0 z-0 h-64 w-full -translate-x-1/2 bg-lime-500/5 blur-[100px]" />

      {desktop}
      {/* Header fixed glass */}
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-border bg-background/95 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur-xl">
        <div className="relative flex h-12 items-center">
          <button
            type="button"
            onClick={handleBack}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-muted transition hover:bg-white/20 active:scale-95"
            aria-label="Retour"
          >
            <ChevronLeft className="h-5 w-5 text-foreground" />
          </button>
          <span className="absolute left-1/2 -translate-x-1/2 text-sm font-medium text-foreground">
            {title}
          </span>
        </div>
      </header>

      <div data-lz-history-legacy>{children}</div>
    </div>
  )
}
