'use client'

import type { ReactNode } from 'react'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { Button, Tabs, TabsContent, TabsList, TabsTrigger } from '@make-the-change/core/ui'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useLocale } from 'next-intl'
import { BottomActionBar } from '@/app/[locale]/_components/bottom-action-bar'
import { ProjectCarnet, type ProducerCarnet } from './project-carnet'
import { getProjectDetailCtaLabel } from '../_utils/project-detail-cta'
import './project-detail-desktop.css'
import './project-chapters.css'

const PRODUCER_CARNET_QUERY = '(min-width: 64rem) and (hover: hover) and (pointer: fine)'
function subscribeToCarnet(change: () => void) {
  const media = window.matchMedia(PRODUCER_CARNET_QUERY)
  media.addEventListener('change', change)
  return () => media.removeEventListener('change', change)
}
const getCarnet = () => window.matchMedia(PRODUCER_CARNET_QUERY).matches
const ignoreCarnet = () => () => {}
const serverWithoutCarnet = () => false

const MOBILE_STICKY_QUERY = '(width < 48rem) and (height >= 32rem) and (orientation: portrait)'
const READING_RAIL_QUERY = '(min-width: 80rem)'

function subscribeToReadingRail(onChange: () => void) {
  const media = window.matchMedia(READING_RAIL_QUERY)
  media.addEventListener('change', onChange)
  return () => media.removeEventListener('change', onChange)
}

const getReadingRail = () => window.matchMedia(READING_RAIL_QUERY).matches
const getServerReadingRail = () => false

const emptyEdges = { overflow: false, before: false, after: false }
const navigationCopy = {
  fr: { label: 'Explorer le projet', before: 'Voir les rubriques précédentes', after: 'Voir les rubriques suivantes' },
  en: { label: 'Explore the project', before: 'Show previous sections', after: 'Show next sections' },
  nl: { label: 'Verken het project', before: 'Vorige onderdelen tonen', after: 'Volgende onderdelen tonen' },
}

function revealTab(list: HTMLElement, tab: HTMLElement) {
  const view = list.getBoundingClientRect()
  const item = tab.getBoundingClientRect()
  const edge = 12
  if (item.left < view.left + edge) {
    list.scrollLeft += item.left - view.left - edge
  } else if (item.right > view.right - edge) {
    list.scrollLeft += item.right - view.right + edge
  }
}

export type ProjectDetailTabId =
  | 'overview'
  | 'impact'
  | 'producer'
  | 'rewards'
  | 'updates'
  | 'faq'

export type ProjectDetailTab = {
  id: ProjectDetailTabId
  label: string
  content: ReactNode
}

type ProjectDetailTabsProps = {
  tabs: ProjectDetailTab[]
  opening: ReactNode
  isFundingClosed: boolean
  isContributionProject: boolean
  closedLabel: string
  contributionCtaLabel: string
  desktopFunding?: ReactNode
  mobileFundingNote?: string
  fieldNotebookAnchor?: string
  fieldRestorationAnchor?: string
  supportCtaLabel: string
  desktopSupportCtaLabel?: string
  producerCarnet?: ProducerCarnet
}

export function ProjectDetailTabs(props: ProjectDetailTabsProps) {
  const isDesktop = useSyncExternalStore(
    props.producerCarnet ? subscribeToCarnet : ignoreCarnet,
    props.producerCarnet ? getCarnet : serverWithoutCarnet,
    serverWithoutCarnet,
  )
  const locale = useLocale()
  if (isDesktop && props.producerCarnet) {
    return <ProjectCarnet data={props.producerCarnet} tabs={props.tabs} funding={props.desktopFunding} closed={props.isFundingClosed} closedLabel={props.closedLabel} locale={locale} />
  }
  return <ProjectLegacyDetailTabs {...props} />
}

function ProjectLegacyDetailTabs({
  tabs,
  opening,
  isFundingClosed,
  isContributionProject,
  closedLabel,
  contributionCtaLabel,
  supportCtaLabel,
  desktopSupportCtaLabel,
  desktopFunding,
  mobileFundingNote,
  fieldNotebookAnchor,
  fieldRestorationAnchor,
}: ProjectDetailTabsProps) {
  const [selectedTab, setSelectedTab] = useState<ProjectDetailTabId>('overview')
  const activeTab = tabs.find((tab) => tab.id === selectedTab)?.id ?? tabs[0]?.id ?? 'overview'
  const tabNavRef = useRef<HTMLDivElement>(null)
  const tabListRef = useRef<HTMLDivElement>(null)
  const [edges, setEdges] = useState(emptyEdges)
  const locale = useLocale()
  const navCopy = locale === 'nl' ? navigationCopy.nl : locale === 'en' ? navigationCopy.en : navigationCopy.fr
  const isReadingRail = useSyncExternalStore(subscribeToReadingRail, getReadingRail, getServerReadingRail)
  const ctaLabel = getProjectDetailCtaLabel({
    activeTab,
    isFundingClosed,
    isContributionProject,
    closedLabel,
    contributionCtaLabel,
    supportCtaLabel,
  })

  useEffect(() => {
    const nav = tabNavRef.current
    const list = tabListRef.current
    if (!nav || !list || isReadingRail) return

    const update = () => {
      const overflow = list.scrollWidth > nav.clientWidth + 2
      const next = {
        overflow,
        before: overflow && list.scrollLeft > 2,
        after: overflow && list.scrollLeft + list.clientWidth < list.scrollWidth - 2,
      }
      setEdges((prev) => prev.overflow === next.overflow && prev.before === next.before && prev.after === next.after ? prev : next)
    }
    const observer = new ResizeObserver(update)
    observer.observe(nav)
    observer.observe(list)
    list.addEventListener('scroll', update, { passive: true })
    update()
    return () => {
      observer.disconnect()
      list.removeEventListener('scroll', update)
    }
  }, [isReadingRail, tabs.length])

  useEffect(() => {
    const nav = tabNavRef.current
    const scroller = nav?.closest<HTMLElement>('[data-mtc-project-desktop-layout]')
    const shell = scroller?.closest('[data-mtc-ui]')
    const header = shell?.querySelector<HTMLElement>(':scope > [data-mtc-mobile-header]')
    if (!nav || !scroller || !header || document.body.dataset.mtcSurface !== 'support') return
    const portrait = window.matchMedia(MOBILE_STICKY_QUERY)
    const update = () => {
      if (!portrait.matches) {
        delete nav.dataset.projectTabsSticky
        nav.style.removeProperty('--project-tabs-mobile-top')
        return
      }
      const inset = Math.max(0, header.getBoundingClientRect().bottom - scroller.getBoundingClientRect().top)
      nav.style.setProperty('--project-tabs-mobile-top', `${inset}px`)
      nav.dataset.projectTabsSticky = ''
    }
    const observer = new ResizeObserver(update)
    observer.observe(header)
    observer.observe(scroller)
    portrait.addEventListener('change', update)
    update()
    return () => {
      observer.disconnect()
      portrait.removeEventListener('change', update)
      delete nav.dataset.projectTabsSticky
      nav.style.removeProperty('--project-tabs-mobile-top')
    }
  }, [isReadingRail])

  const [pendingJump, setPendingJump] = useState<{ anchor: string; tab: ProjectDetailTabId } | null>(null)
  useEffect(() => {
    if (!fieldNotebookAnchor && !fieldRestorationAnchor) return
    const revealFieldSection = () => {
      const hash = window.location.hash
      const target = fieldRestorationAnchor && hash === `#${fieldRestorationAnchor}`
        ? { anchor: fieldRestorationAnchor, tab: 'overview' as const }
        : fieldNotebookAnchor && hash === `#${fieldNotebookAnchor}`
          ? { anchor: fieldNotebookAnchor, tab: 'updates' as const }
          : null
      setPendingJump(target)
      if (target) setSelectedTab(target.tab)
    }
    revealFieldSection()
    window.addEventListener('hashchange', revealFieldSection)
    return () => window.removeEventListener('hashchange', revealFieldSection)
  }, [fieldNotebookAnchor, fieldRestorationAnchor])

  useEffect(() => {
    if (!pendingJump || activeTab !== pendingJump.tab) return
    const frame = requestAnimationFrame(() => {
      const section = document.getElementById(pendingJump.anchor)
      section?.focus({ preventScroll: true })
      const nav = tabNavRef.current
      const list = tabListRef.current
      const tab = list?.querySelector<HTMLElement>('[data-project-tab-id=' + activeTab + ']')
      if (list && tab && !getReadingRail()) revealTab(list, tab)
      const scroller = nav?.closest<HTMLElement>('[data-mtc-project-desktop-layout]')
      if (section && nav?.hasAttribute('data-project-tabs-sticky') && scroller) {
        const navTop = Number.parseFloat(nav.style.getPropertyValue('--project-tabs-mobile-top')) || 0
        scroller.scrollTo({
          top: scroller.scrollTop + section.getBoundingClientRect().top - scroller.getBoundingClientRect().top - navTop - nav.offsetHeight - 8,
          behavior: 'instant',
        })
      } else {
        section?.scrollIntoView({ block: 'start', behavior: 'instant' })
      }
      setPendingJump(null)
    })
    return () => cancelAnimationFrame(frame)
  }, [activeTab, pendingJump])

  const activate = (tabId: ProjectDetailTabId, moveFocus = false) => {
    if (!tabs.some((tab) => tab.id === tabId)) return
    const hash = window.location.hash
    if ((tabId !== 'updates' && fieldNotebookAnchor && hash === `#${fieldNotebookAnchor}`) ||
        (tabId !== 'overview' && fieldRestorationAnchor && hash === `#${fieldRestorationAnchor}`)) {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
      setPendingJump(null)
    }
    setSelectedTab(tabId)
    requestAnimationFrame(() => {
      const nav = tabNavRef.current
      const list = tabListRef.current
      const active = list?.querySelector<HTMLElement>('[data-project-tab-id=' + tabId + ']')
      const content = nav?.closest('[data-mtc-project-desktop-tabs]')
      const scroller = nav?.closest<HTMLElement>('[data-mtc-project-desktop-layout]')
      const panel = content?.querySelector('[data-project-panel-id=' + tabId + ']:not([hidden])')
      if (!nav || !list || !active || !scroller || !panel) return

      // Keyboard browsing uses Base UI's roving focus. An external action
      // (the support button) brings focus to its newly selected section.
      if (moveFocus) active.focus({ preventScroll: true })
      const vertical = getReadingRail()
      if (!vertical) revealTab(list, active)
      const target = vertical ? panel : nav
      const viewport = scroller.getBoundingClientRect()
      const header = scroller.closest('[data-mtc-ui]')?.querySelector(':scope > header')
      const visibleTop = Math.max(viewport.top, header?.getBoundingClientRect().bottom ?? viewport.top)
      const offset = target.getBoundingClientRect().top - visibleTop
      // A regular tab click needn't pull the reader away from the top of
      // the project if the new content already starts in the viewport.
      const panelTop = panel.getBoundingClientRect().top
      if (nav.hasAttribute('data-project-tabs-sticky')) {
        const panelStart = visibleTop + nav.offsetHeight
        if (moveFocus || panelTop < panelStart - 2 || panelTop > viewport.bottom - 128) {
          scroller.scrollTo({ top: scroller.scrollTop + panelTop - panelStart, behavior: 'instant' })
        }
        return
      }
      if (moveFocus || offset < -2 || panelTop > viewport.bottom - 128) {
        scroller.scrollTo({ top: scroller.scrollTop + offset - 12, behavior: 'instant' })
      }
    })
  }

  const scrollTabs = (direction: -1 | 1) => {
    const list = tabListRef.current
    if (!list) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    list.scrollBy({ left: Math.max(100, list.clientWidth * .65) * direction, behavior: reduceMotion ? 'instant' : 'smooth' })
  }

  const showScrollButtons = !isReadingRail && edges.overflow

  return (
    <Tabs
      data-mtc-project-desktop-tabs
      value={activeTab}
      orientation={isReadingRail ? 'vertical' : 'horizontal'}
      onValueChange={(value) => {
        const tab = tabs.find((item) => item.id === value)
        if (tab) activate(tab.id)
      }}
    >
      {opening}
      <div ref={tabNavRef} data-project-tabs-nav data-scroll-controls={showScrollButtons || undefined}>
        <TabsList
          ref={tabListRef}
          aria-label={navCopy.label}
          className="flex h-auto rounded-none bg-transparent p-0"
        >
          {tabs.map((tab, index) => (
            <TabsTrigger
              key={tab.id}
              value={tab.id}
              data-project-tab-id={tab.id}
              onFocus={(event) => {
                if (!getReadingRail() && tabListRef.current) revealTab(tabListRef.current, event.currentTarget)
              }}
            >
              <span data-project-tab-number aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {showScrollButtons ? (
          <>
            <button type="button" data-project-tab-scroll="before" aria-label={navCopy.before} tabIndex={-1} aria-disabled={!edges.before} onClick={() => { if (edges.before) scrollTabs(-1) }}>
              <ChevronLeft size={17} aria-hidden="true" />
            </button>
            <button type="button" data-project-tab-scroll="after" aria-label={navCopy.after} tabIndex={-1} aria-disabled={!edges.after} onClick={() => { if (edges.after) scrollTabs(1) }}>
              <ChevronRight size={17} aria-hidden="true" />
            </button>
          </>
        ) : null}
      </div>

      {tabs.map((tab) => (
        <TabsContent
          key={tab.id}
          value={tab.id}
          data-mtc-project-desktop-panel
          data-project-panel-id={tab.id}
          className="mt-0 pb-44 sm:pb-48"
        >
          {tab.content}
        </TabsContent>
      ))}

      <BottomActionBar className="mtc-wide-project-cta fixed bottom-0 left-0 right-0 z-40 w-full">
        {desktopFunding ? <div data-mtc-project-desktop-funding className="hidden">{desktopFunding}</div> : null}
        {mobileFundingNote ? (
          <p className="mb-2 text-center text-xs text-muted-foreground md:hidden">{mobileFundingNote}</p>
        ) : null}
        {isFundingClosed ? (
          <Button
            className="h-14 w-full justify-center gap-0 rounded-2xl bg-white/10 text-center text-lg font-black text-muted-foreground hover:bg-white/10 [&_svg]:hidden"
            disabled
          >
            {ctaLabel}
          </Button>
        ) : (
          <Button
            type="button"
            onClick={() => activate('rewards', true)}
            className="flex h-14 w-full items-center justify-center rounded-2xl bg-lime-400 px-4 text-center text-lg font-black text-black shadow-sm transition-transform active:scale-95"
          >
            {!isContributionProject && desktopSupportCtaLabel ? (
              <>
                <span data-mtc-project-cta-mobile>{ctaLabel}</span>
                <span data-mtc-project-cta-desktop>{activeTab === 'rewards' ? ctaLabel : desktopSupportCtaLabel}</span>
              </>
            ) : ctaLabel}
          </Button>
        )}
      </BottomActionBar>
    </Tabs>
  )
}
