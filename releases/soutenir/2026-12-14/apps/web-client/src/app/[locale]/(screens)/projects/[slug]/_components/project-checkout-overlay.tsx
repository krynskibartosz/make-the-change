'use client'

import { openPresentationCheckout } from '@/lib/lisiaro/presentation-client'
import dynamic from 'next/dynamic'
import { useLocale } from 'next-intl'
import { CompactReefSimulation } from './compact-reef-simulation'
import { useEffect, useRef, useState, type ComponentProps, type MouseEvent, type ReactNode } from 'react'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { isContributionType, isSupportType } from '../_utils/project-type-guards'
import { markProjectCheckoutTraversal } from './project-checkout-history'
import { isMockDataSource } from '@/lib/mock/data-source'
import type { ProjectContributeOneFlow } from '../contribute/_components/project-contribute-one-flow'
import type { ProjectSupportOneFlow } from '../support/_components/project-support-one-flow'

const CompactDemo = dynamic(() => import('./compact-support-demo').then(m => m.CompactSupportDemo), { ssr: false })
const SupportFlow = dynamic(() => import('../support/_components/project-support-one-flow').then(m => m.ProjectSupportOneFlow), { ssr: false })
const ContributeFlow = dynamic(() => import('../contribute/_components/project-contribute-one-flow').then(m => m.ProjectContributeOneFlow), { ssr: false })
const desktop = '(min-width: 64rem) and (hover: hover) and (pointer: fine)'
const historyKey = 'lisiaroProjectCheckout'

type SupportProps = ComponentProps<typeof ProjectSupportOneFlow>
type ContributionProject = ComponentProps<typeof ProjectContributeOneFlow>['project']
type CheckoutProject = Omit<SupportProps['project'], 'type'> & {
  type: string | null
  donationOptions?: ContributionProject['donationOptions'] | null
}
type Selection = { kind: 'support'; tier?: string; amount?: number } | { kind: 'contribute'; option?: string }

export function ProjectCheckoutOverlay({ enabled, checkout, species, showReefFieldNote, fixedStripeTestHref, children }: {
  enabled: boolean
  checkout: CheckoutProject
  species: NonNullable<SupportProps['species']>
  showReefFieldNote: boolean
  fixedStripeTestHref?: string
  children: ReactNode
}) {
  const locale = useLocale()
  const reefHeading = useRef<HTMLHeadingElement>(null)
  const producerHeading = useRef<HTMLHeadingElement>(null)
  const [selection, setSelection] = useState<Selection | null>(null)
  const trigger = useRef<HTMLAnchorElement | null>(null)
  const entry = useRef<string | null>(null)
  const closing = useRef(false)
  const remembered = useRef<Selection | null>(null)
  const visible = useRef(false)
  const projectUrl = useRef<string | null>(null)
  const priorScrollRestoration = useRef<ScrollRestoration | null>(null)
  const scroll = useRef<{ element: HTMLElement | null; top: number; x: number; y: number } | null>(null)

  const restoreScrollMode = () => {
    if (priorScrollRestoration.current !== null) {
      window.history.scrollRestoration = priorScrollRestoration.current
      priorScrollRestoration.current = null
    }
  }

  const restoreScroll = () => {
    const position = scroll.current
    if (position?.element?.isConnected && position.element.scrollTop !== position.top) {
      position.element.scrollTop = position.top
    }
    if (position && (window.scrollX !== position.x || window.scrollY !== position.y)) {
      window.scrollTo({ left: position.x, top: position.y, behavior: 'instant' })
    }
  }

  const restoreFocus = () => {
    const opener = trigger.current
    requestAnimationFrame(() => { if (opener?.isConnected) opener.focus({ preventScroll: true }) })
  }

  useEffect(() => {
    if (!enabled) return
    const onPopState = (event: PopStateEvent) => {
      const sameProject = projectUrl.current === window.location.href
      const current = sameProject && entry.current !== null && event.state?.[historyKey] === entry.current &&
        window.matchMedia(desktop).matches ? remembered.current : null
      const wasVisible = visible.current
      if (sameProject && (wasVisible || current)) {
        // Capture runs before the carnet's ordinary popstate listener.
        markProjectCheckoutTraversal(event)
        if (current) window.history.scrollRestoration = 'manual'
        restoreScroll()
        if (!current) restoreFocus()
      }
      visible.current = Boolean(current)
      setSelection(current)
      closing.current = false
      if (wasVisible && !current) {
        // Keep manual restoration until the native traversal has completed.
        requestAnimationFrame(() => { if (!visible.current) restoreScrollMode() })
      }
    }
    window.addEventListener('popstate', onPopState, true)
    return () => {
      window.removeEventListener('popstate', onPopState, true)
      restoreScrollMode()
    }
  }, [enabled])

  const open = (event: MouseEvent<HTMLDivElement>) => {
    if (!enabled || selection || event.defaultPrevented ||
      event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
    if (!link || !event.currentTarget.contains(link) || link.hasAttribute('download') ||
      (link.target && link.target !== '_self')) return
    const url = new URL(link.href)
    const projectPath = window.location.pathname.replace(/\/$/, '')
    if (url.origin !== window.location.origin || !projectPath.endsWith('/projects/' + checkout.slug)) return
    let next: Selection
    if (url.pathname === projectPath + '/support' && isSupportType(checkout.type)) {
      const amount = Number(url.searchParams.get('amount'))
      next = { kind: 'support', tier: url.searchParams.get('tier') || undefined, amount: Number.isFinite(amount) && amount > 0 ? amount : undefined }
    } else if (url.pathname === projectPath + '/contribute' && isContributionType(checkout.type) && checkout.donationOptions?.length) {
      next = { kind: 'contribute', option: url.searchParams.get('option') || undefined }
    } else return

    if (locale === 'fr' && (
      (checkout.slug === 'oliviers-sardaigne' && next.kind === 'support' && openPresentationCheckout('producteur', { tier: next.tier })) ||
      (checkout.slug === 'recifs-coraux-karimunjawa' && next.kind === 'contribute' && openPresentationCheckout('terrain'))
    )) {
      event.preventDefault()
      return
    }
    if (!window.matchMedia(desktop).matches) return

    // Same visible URL (including the chapter hash). The added history entry makes
    // browser Back a close action without invoking Next's single intercepted slot.
    const token = String(Date.now())
    const history = window.history
    const oldScrollMode = history.scrollRestoration
    if (priorScrollRestoration.current === null) priorScrollRestoration.current = oldScrollMode
    history.scrollRestoration = 'manual'
    try { history.pushState({ [historyKey]: token }, '', window.location.href) }
    catch {
      restoreScrollMode()
      return
    }
    projectUrl.current = window.location.href
    event.preventDefault()
    trigger.current = link
    const scroller = link.closest<HTMLElement>('[data-mtc-project-desktop-layout]')
    scroll.current = { element: scroller, top: scroller?.scrollTop ?? 0, x: window.scrollX, y: window.scrollY }
    // Safari doesn't focus pointer-clicked links; the dialog should record this
    // link as its return-focus target rather than the previous chapter control.
    link.focus({ preventScroll: true })
    visible.current = true
    entry.current = token
    remembered.current = next
    closing.current = false
    setSelection(next)
  }

  const close = () => {
    if (closing.current) return
    closing.current = true
    if (entry.current !== null && window.history.state?.[historyKey] === entry.current) {
      window.history.back()
    } else {
      setSelection(null)
      visible.current = false
      restoreScroll()
      restoreFocus()
      restoreScrollMode()
    }
  }

  const { type, donationOptions, supportRewardTiers, ...common } = checkout
  // Hosted account trials may record a simulation; development may use the
  // local Studio pilot. Never route those flows through the public read-only demo.
  const publicReefSimulation = isMockDataSource && showReefFieldNote &&
    process.env.NODE_ENV === 'production' && process.env.NEXT_PUBLIC_LISIARO_SHARED_AUTH !== '1'
  const useCompactReef = selection?.kind === 'contribute' && publicReefSimulation
  const useCompactProducer = selection?.kind === 'support' && isMockDataSource
  const dialogClassName = useCompactReef
    ? 'mtc-checkout-route-dialog lz-compact-reef-shell'
    : selection?.kind === 'support' && isMockDataSource
      ? 'mtc-checkout-route-dialog lz-compact-support-shell'
      : 'mtc-checkout-route-dialog'

  return (
    <>
      <div className="contents" onClickCapture={open}>{children}</div>
      {selection && (
        <FullScreenSlideModal
          className={dialogClassName}
          accessibleLabel={checkout.name}
          initialFocusRef={useCompactReef ? reefHeading : useCompactProducer ? producerHeading : undefined}
          closeAriaLabel={useCompactReef || useCompactProducer ? (locale === 'en' ? 'Close' : locale === 'nl' ? 'Sluiten' : 'Fermer') : undefined}
          headerMode="close"
          onClose={close}
        >
          {selection.kind === 'support' && isSupportType(type) && (
            isMockDataSource
              ? <CompactDemo project={{ ...common, type, supportRewardTiers }} initialAmount={selection.amount} initialTierId={selection.tier} onClose={close} headingRef={producerHeading} fixedStripeTestHref={fixedStripeTestHref} />
              : <SupportFlow project={{ ...common, type, supportRewardTiers }} presentation="modal" isAuthenticated={false}
                initialAmount={selection.amount} initialTierId={selection.tier} species={species} discoveredSpeciesId={species[0]?.id ?? null} />
          )}
          {selection.kind === 'contribute' && isContributionType(type) && donationOptions?.length ? (
            useCompactReef
              ? <CompactReefSimulation headingRef={reefHeading} slug={checkout.slug} projectName={checkout.name} onClose={close}
                initialAmount={selection.option ? donationOptions.find(option => option.id === selection.option)?.price : undefined} />
              : <ContributeFlow project={{ ...common, type, donationOptions }} presentation="modal" isAuthenticated={false}
                showReefFieldNote={showReefFieldNote} discoveredSpeciesId={null} initialOptionId={selection.option}
                showDesktopRecordingNotice={isMockDataSource && showReefFieldNote} />
          ) : null}
        </FullScreenSlideModal>
      )}
    </>
  )
}
