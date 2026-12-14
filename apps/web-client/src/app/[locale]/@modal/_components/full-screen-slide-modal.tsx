'use client'

import { ArrowLeft, X } from 'lucide-react'
import type { PropsWithChildren, RefObject } from 'react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Dialog, DialogBackdrop, DialogClose, DialogPopup, DialogPortal, DialogTitle } from '@make-the-change/core/ui'
import { useLocale } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { cn } from '@/lib/utils'
import { SupportDesktopBreadcrumb, SupportDesktopNavigation, type SupportSection } from '../../_components/support-desktop-navigation'

const desktopQuery = '(min-width: 48rem)'

function subscribeDesktop(callback: () => void) {
  const size = window.matchMedia(desktopQuery)
  size.addEventListener('change', callback)
  return () => size.removeEventListener('change', callback)
}
function desktopSnapshot() { return window.matchMedia(desktopQuery).matches }
function mobileSnapshot() { return false }

type FullScreenSlideModalProps = PropsWithChildren<{
  title?: string
  accessibleLabel?: string
  initialFocusRef?: RefObject<HTMLElement | null>
  closeAriaLabel?: string
  fallbackHref?: string
  headerMode?: 'back' | 'close' | 'none' | 'dynamic' | 'responsive-close'
  headerRight?: React.ReactNode
  detailHeaderThumbnail?: { src: string; kind: 'project' | 'partner' | 'species' | 'advantage' }
  className?: string
  contentClassName?: string
  onClose?: () => void
  /** Return true when an inner view consumes the Back/Escape action. */
  consumeClose?: () => boolean
  preferFallbackHref?: boolean
  refreshOnClose?: boolean
  hideElevatedHeaderBorder?: boolean
  /** Rend le modal comme une page normale (pas d'overlay fixed, pas de scroll lock, pas d'animation). */
  asPage?: boolean
  desktopSection?: SupportSection
  desktopCanonical?: boolean
  desktopSettingsTrail?: boolean
  desktopBreadcrumbTitle?: string
  desktopPartnerContext?: { project?: { slug: string; title: string } }
}>

export function FullScreenSlideModal({
  title,
  accessibleLabel,
  initialFocusRef,
  closeAriaLabel,
  fallbackHref = '/community',
  headerMode = 'back',
  headerRight,
  detailHeaderThumbnail,
  className,
  contentClassName,
  onClose,
  consumeClose,
  preferFallbackHref = false,
  refreshOnClose,
  hideElevatedHeaderBorder = false,
  asPage = false,
  desktopSection,
  desktopCanonical = asPage,
  desktopSettingsTrail = false,
  desktopBreadcrumbTitle,
  desktopPartnerContext,
  children,
}: FullScreenSlideModalProps) {
  const router = useRouter()
  const locale = useLocale()
  const closeLabel = locale === 'en' ? 'Close' : locale === 'nl' ? 'Sluiten' : 'Fermer'
  const backLabel = locale === 'en' ? 'Back' : locale === 'nl' ? 'Terug' : 'Retour' 
  const [container, setContainer] = useState<HTMLDivElement | null>(null)
  const [open, setOpen] = useState(true)
  const isClosingRef = useRef(false)
  const [isHeaderElevated, setIsHeaderElevated] = useState(false)
  const desktopViewport = useSyncExternalStore(subscribeDesktop, desktopSnapshot, mobileSnapshot)
  const desktopDocument = Boolean(desktopSection && desktopViewport)
  const desktopIntercept = desktopDocument && !desktopCanonical
  const desktopContent = useRef<HTMLDivElement>(null)
  const [heroAboveHeader, setHeroAboveHeader] = useState(false)
  const [titleHasRoom, setTitleHasRoom] = useState(false)
  const thumbTitle = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (!detailHeaderThumbnail || headerMode !== 'dynamic' || desktopViewport || !container) return
    const text = thumbTitle.current
    const row = text?.parentElement
    const header = row?.closest('header')
    if (!row || !text || !header) return

    const selector = {
      project: '[data-mtc-wide-project-hero]',
      partner: '[data-producer-hero]',
      species: '[data-mtc-species-hero]',
      advantage: '[data-mtc-responsive-advantage-cover]',
    }[detailHeaderThumbnail.kind]
    let frame = 0
    const check = () => {
      const hero = Array.from(container.querySelectorAll<HTMLElement>(selector))
        .find(node => node.getBoundingClientRect().height > 0)
      setHeroAboveHeader(Boolean(hero && hero.getBoundingClientRect().bottom <= header.getBoundingClientRect().bottom))
      setTitleHasRoom(text.getBoundingClientRect().width + 30 <= row.clientWidth)
    }
    const queue = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(check)
    }
    const observer = new ResizeObserver(queue)
    observer.observe(row)
    observer.observe(text)
    observer.observe(header)
    container.addEventListener('scroll', queue, { passive: true, capture: true })
    queue()
    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      container.removeEventListener('scroll', queue, true)
      setHeroAboveHeader(false)
      setTitleHasRoom(false)
    }
  }, [container, desktopViewport, detailHeaderThumbnail, title, headerMode])

  const dynamicTitle = detailHeaderThumbnail && !desktopViewport ? (
    <>
      {titleHasRoom ? (
        <span
          aria-hidden="true"
          data-lisiaro-detail-header-thumbnail-slot={detailHeaderThumbnail.kind}
          className={cn(
            'pointer-events-none mr-2 inline-block h-[22px] w-[22px] overflow-hidden rounded-[4px] align-middle motion-safe:transition-opacity motion-safe:duration-200',
            isHeaderElevated && heroAboveHeader ? 'opacity-100' : 'opacity-0',
          )}
        >
          {isHeaderElevated && heroAboveHeader ? (
            <img src={detailHeaderThumbnail.src} alt="" draggable={false} width={22} height={22}
              data-lisiaro-detail-header-thumbnail={detailHeaderThumbnail.kind}
              className={cn('block h-full w-full select-none', detailHeaderThumbnail.kind === 'partner' ? 'bg-white object-contain p-px' : 'object-cover')}
            />
          ) : null}
        </span>
      ) : null}
      <span ref={thumbTitle} className="inline-block max-w-full truncate align-middle">{title}</span>
    </>
  ) : title

  useEffect(() => {
    if (!desktopIntercept) return
    const background = document.getElementById('lisiaro-page-layer')
    if (!background) return
    const previouslyFocused = document.activeElement
    const detailPath = window.location.pathname
    const opener = previouslyFocused instanceof HTMLElement && background.contains(previouslyFocused)
      ? previouslyFocused
      : Array.from(background.querySelectorAll<HTMLAnchorElement>('a[href]')).find(link => link.pathname === detailPath)
    const wasInert = background.inert
    const wasAriaHidden = background.getAttribute('aria-hidden')
    background.inert = true
    background.setAttribute('aria-hidden', 'true')
    const frame = requestAnimationFrame(() => desktopContent.current?.focus({ preventScroll: true }))
    return () => {
      cancelAnimationFrame(frame)
      background.inert = wasInert
      if (wasAriaHidden === null) background.removeAttribute('aria-hidden')
      else background.setAttribute('aria-hidden', wasAriaHidden)
      if (opener?.isConnected && background.contains(opener)) {
        opener.focus({ preventScroll: true })
      }
    }
  }, [desktopIntercept, title])

  useEffect(() => {
    if (headerMode !== 'dynamic') {
      setIsHeaderElevated(false)
      return
    }

    if (!container) return

    const handleScroll = (event: Event) => {
      const target = event.target as HTMLElement | null
      if (!target) return

      const scrollRoot =
        target === container
          ? container
          : target instanceof HTMLElement && target.hasAttribute('data-modal-scroll-root')
            ? target
            : null

      if (!scrollRoot) return

      const nextElevated = scrollRoot.scrollTop > 60
      setIsHeaderElevated((previous) => (previous === nextElevated ? previous : nextElevated))
    }

    container.addEventListener('scroll', handleScroll, { passive: true, capture: true })

    return () => {
      container.removeEventListener('scroll', handleScroll, true)
    }
  }, [headerMode, container])

  useEffect(() => {
    if (!title) return

    const previousTitle = document.title
    const surface = document.documentElement.dataset.lisiaro
    const brand = surface === 'learn' ? 'Lisiaro Atlas' : surface === 'support' ? 'Lisiaro' : 'Make the Change'
    document.title = `${title} | ${brand}`

    return () => {
      document.title = previousTitle
    }
  }, [title])

  const handleClose = () => {
    if (isClosingRef.current || consumeClose?.()) return
    isClosingRef.current = true

    // Always start visual close (independent of caller-provided onClose)
    setOpen(false)

    if (onClose) {
      onClose()
      return
    }

    if (refreshOnClose) {
      router.refresh()
    }

    setTimeout(() => {
      if (!preferFallbackHref && !asPage && (!desktopDocument || !desktopCanonical) && typeof window !== 'undefined' && window.history.length > 1) {
        router.back()
        return
      }

      router.push(fallbackHref)
    }, 200)
  }

  if (asPage || desktopDocument) {
    return (
      <div
        data-mtc-ui
        data-mtc-detail-surface
        data-mtc-desktop-detail={desktopSection ? desktopIntercept ? 'intercepted' : 'canonical' : undefined}
        ref={setContainer}
        className={cn(
          'relative h-[100dvh] w-full flex flex-col bg-background overflow-hidden',
          className,
        )}
      >
        {desktopSection && title ? (
          <div data-mtc-desktop-detail-chrome>
            <SupportDesktopNavigation section={desktopSection} />
            <SupportDesktopBreadcrumb
              section={desktopSection}
              title={desktopBreadcrumbTitle ?? title}
              fallbackHref={fallbackHref}
              onReturn={desktopIntercept ? handleClose : undefined}
              partnerContext={desktopPartnerContext}
              thumbnail={detailHeaderThumbnail}
              settingsTrail={desktopSettingsTrail}
            />
          </div>
        ) : null}
        {headerMode === 'back' ? (
          <header data-mtc-local-detail-chrome data-mtc-mobile-header="solid" className="sticky top-0 z-10 flex items-center gap-2 border-b border-white/5 bg-background/90 px-2 py-1 backdrop-blur-md">
            <button onClick={handleClose} className="p-4" aria-label="Retour">
              <ArrowLeft className="h-6 w-6 text-white" />
            </button>
            {title ? <p className="truncate text-base font-semibold text-white">{title}</p> : null}
          </header>
        ) : null}

        {headerMode === 'close' ? (
          <button
            data-mtc-local-detail-chrome
            onClick={handleClose}
            aria-label="Fermer"
            className="absolute right-5 top-[max(1.5rem,calc(env(safe-area-inset-top)+0.5rem))] z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 backdrop-blur-md transition-colors active:bg-white/20"
          >
            <X className="h-5 w-5 text-white/90" />
          </button>
        ) : null}

        {headerMode === 'dynamic' ? (
          <header
            data-mtc-local-detail-chrome
            data-mtc-mobile-header={isHeaderElevated ? 'elevated' : 'media'}
            data-mtc-header-borderless={hideElevatedHeaderBorder || undefined}
            className={cn(
              'fixed inset-x-0 top-0 z-20 transition-all duration-500 ease-out',
              isHeaderElevated
                ? cn(
                    'bg-[#0B0F15]/55 backdrop-blur-2xl shadow-[0_4px_20px_rgba(0,0,0,0.12)]',
                    hideElevatedHeaderBorder
                      ? 'border-b border-transparent'
                      : 'border-b border-white/[0.05]',
                  )
                : 'border-b border-transparent bg-transparent',
            )}
          >
            <div className="flex items-center gap-2 px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
              <button
                onClick={handleClose}
                data-mtc-media={isHeaderElevated ? undefined : true}
                data-mtc-floating-media={isHeaderElevated ? undefined : true}
                className={cn(
                  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                  isHeaderElevated
                    ? 'border-transparent bg-transparent active:bg-white/10'
                    : 'border-white/[0.06] bg-black/10 backdrop-blur-sm active:bg-black/20',
                )}
                aria-label="Retour"
              >
                <ArrowLeft className="h-4 w-4 text-white/90" />
              </button>
              <p
                className={cn(
                  'flex-1 truncate text-center text-[13px] font-medium text-white/90 transition-all duration-300',
                  isHeaderElevated ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1',
                )}
              >
                {dynamicTitle}
              </p>
              {headerRight ? (
                <div className="shrink-0">{headerRight}</div>
              ) : (
                <span aria-hidden className="h-9 w-9 shrink-0" />
              )}
            </div>
          </header>
        ) : null}

        <div
          data-modal-scroll-root
          ref={desktopContent}
          role={desktopIntercept ? 'region' : undefined}
          aria-label={desktopIntercept ? title : undefined}
          tabIndex={desktopIntercept ? -1 : undefined}
          className={cn('min-h-0 flex-1', contentClassName)}
        >
          {children}
        </div>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={(v: boolean) => !v && handleClose()} modal>
      <DialogPortal>
        <DialogBackdrop className="fixed inset-0 z-[99] bg-black/30 backdrop-blur-sm transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <DialogPopup
          data-mtc-ui
          data-mtc-detail-surface
          ref={setContainer}
          initialFocus={initialFocusRef}
          className={cn(
            'fixed inset-0 z-[100] flex h-[100dvh] w-full flex-col bg-background overflow-hidden',
            'transition-transform duration-300 ease-out',
            'data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full',
            className,
          )}
        >
          {accessibleLabel ? <DialogTitle className="sr-only">{accessibleLabel}</DialogTitle> : null}
          {headerMode === 'back' || headerMode === 'responsive-close' ? (
            <header data-mtc-mobile-header="solid" className="sticky top-0 z-10 flex items-center gap-2 border-b border-white/5 bg-background/90 px-2 py-1 backdrop-blur-md">
              <button onClick={handleClose} className="p-4" aria-label={headerMode === "responsive-close" && desktopViewport ? closeLabel : backLabel}>
                {headerMode === "responsive-close" && desktopViewport ? <X className="h-5 w-5" aria-hidden="true" /> : <ArrowLeft className="h-6 w-6 text-white" aria-hidden="true" />}
              </button>
              {title ? <p className="truncate text-base font-semibold text-white">{title}</p> : null}
            </header>
          ) : null}

          {headerMode === 'close' ? (
            <DialogClose
              render={(props) => (
                <button
                  {...props}
                  type="button"
                  aria-label={closeAriaLabel ?? 'Fermer'}
                  className="absolute right-5 top-[max(1.5rem,calc(env(safe-area-inset-top)+0.5rem))] z-20 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 backdrop-blur-md transition-colors active:bg-white/20"
                >
                  <X className="h-5 w-5 text-white/90" />
                </button>
              )}
            />
          ) : null}

          {headerMode === 'dynamic' ? (
            <header
              data-mtc-mobile-header={isHeaderElevated ? 'elevated' : 'media'}
              data-mtc-header-borderless={hideElevatedHeaderBorder || undefined}
              className={cn(
                'fixed inset-x-0 top-0 z-20 transition-all duration-500 ease-out',
                isHeaderElevated
                  ? cn(
                      'bg-[#0B0F15]/55 backdrop-blur-2xl shadow-[0_4px_20px_rgba(0,0,0,0.12)]',
                      hideElevatedHeaderBorder
                        ? 'border-b border-transparent'
                        : 'border-b border-white/[0.05]',
                    )
                  : 'border-b border-transparent bg-transparent',
              )}
            >
              <div className="flex items-center gap-2 px-3 pb-2 pt-[max(0.75rem,env(safe-area-inset-top))]">
                <DialogClose
                  render={(props) => (
                    <button
                      {...props}
                      type="button"
                      aria-label="Retour"
                      data-mtc-media={isHeaderElevated ? undefined : true}
                      data-mtc-floating-media={isHeaderElevated ? undefined : true}
                      className={cn(
                        'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-all duration-300',
                        isHeaderElevated
                          ? 'border-transparent bg-transparent active:bg-white/10'
                          : 'border-white/[0.06] bg-black/10 backdrop-blur-sm active:bg-black/20',
                      )}
                    >
                      <ArrowLeft className="h-4 w-4 text-white/90" />
                    </button>
                  )}
                />
                <p
                  className={cn(
                    'flex-1 truncate text-center text-[13px] font-medium text-white/90 transition-all duration-300',
                    isHeaderElevated ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1',
                  )}
                >
                  {dynamicTitle}
                </p>
                {headerRight ? (
                  <div className="shrink-0">{headerRight}</div>
                ) : (
                  <span aria-hidden className="h-9 w-9 shrink-0" />
                )}
              </div>
            </header>
          ) : null}

          <div data-modal-scroll-root className={cn('min-h-0 flex-1', contentClassName)}>
            {children}
          </div>
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  )
}
