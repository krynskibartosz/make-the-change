'use client'

import { useEffect, useRef, useState } from 'react'
import { OrganizationLogo } from '@/components/lisiaro/organization-logo'
import { producerMobileCopy } from './producer-mobile-chapters'

type Chapter = { id: string; label: string; desktopLabel?: string }

const DESKTOP_VIEWPORT = '(min-width: 56rem)'

export function ProducerChapterNav({ chapters, name, logoUrl }: { chapters: Chapter[]; name: string; logoUrl?: string | null }) {
  const nav = useRef<HTMLElement>(null)
  const entry = useRef<{ hash: string; handled: boolean } | null>(null)
  const [current, setCurrent] = useState(chapters[0]?.id)
  const [showIdentity, setShowIdentity] = useState(false)

  useEffect(() => {
    const menu = nav.current
    const scroller = menu?.closest<HTMLElement>('[data-modal-scroll-root]')
    if (!menu || !scroller) return
    const hero = menu.closest('[data-partner-carnet]')?.querySelector('[data-producer-hero]')

    const desktop = window.matchMedia(DESKTOP_VIEWPORT)
    const entryFragment = entry.current ??= { hash: desktop.matches ? window.location.hash : '', handled: false }
    let stop = () => {}

    function subscribe() {
      stop()
      if (!desktop.matches || !scroller) {
        setShowIdentity(false)
        return
      }

      const sections = chapters.flatMap(({ id }) => {
        const section = document.getElementById(id)
        return section && scroller.contains(section) ? [section] : []
      })
      if (!sections.length) return

      let frame = 0
      function measure() {
        frame = 0
        if (!scroller) return

        // The modal content mounts after hydration. Safari may have already tried the
        // fragment before the target existed. Restore it once, never during reading.
        if (entryFragment.hash && !entryFragment.handled) {
          entryFragment.handled = true
          const target = window.location.hash === entryFragment.hash && scroller.scrollTop <= 3
            ? sections.find(section => `#${section.id}` === entryFragment.hash)
            : undefined
          if (target) {
            const offset = parseFloat(getComputedStyle(target).scrollMarginBlockStart) || 0
            const top = target.getBoundingClientRect().top - scroller.getBoundingClientRect().top
            if (top > offset + 3) scroller.scrollTo({ top: top - offset, behavior: 'instant' })
          }
        }

        // The global header is outside this scroll root; its top already excludes that header.
        const scrollTopEdge = scroller.getBoundingClientRect().top
        setShowIdentity(Boolean(hero && hero.getBoundingClientRect().bottom <= scrollTopEdge + 1))
        const readingLine = scrollTopEdge + Math.min(140, Math.max(70, scroller.clientHeight * 0.16))
        const maxScroll = scroller.scrollHeight - scroller.clientHeight
        const atEnd = maxScroll > 3 && maxScroll - scroller.scrollTop <= 3
        let chapter = sections[0]

        if (atEnd) chapter = sections[sections.length - 1]
        else {
          for (const section of sections) {
            if (section.getBoundingClientRect().top > readingLine) break
            chapter = section
          }
        }
        setCurrent(chapter?.id)
      }
      function schedule() {
        if (!frame) frame = requestAnimationFrame(measure)
      }

      const resize = new ResizeObserver(schedule)
      resize.observe(scroller)
      if (hero) resize.observe(hero)
      for (const section of sections) resize.observe(section)
      scroller.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('hashchange', schedule)
      schedule()

      stop = () => {
        resize.disconnect()
        scroller.removeEventListener('scroll', schedule)
        window.removeEventListener('hashchange', schedule)
        cancelAnimationFrame(frame)
      }
    }

    subscribe()
    desktop.addEventListener('change', subscribe)
    return () => {
      desktop.removeEventListener('change', subscribe)
      stop()
    }
  }, [chapters])

  return (
    <nav ref={nav} className="lz-producer-nav" aria-label="Dans cette fiche">
      {showIdentity && (
        <div className="lz-producer-nav-identity" data-producer-nav-identity aria-hidden="true">
          <OrganizationLogo logoUrl={logoUrl} size={32} />
          <span>{name}</span>
        </div>
      )}
      <p>Dans cette fiche</p>
      {chapters.map(({ id, label, desktopLabel }, index) => (
        <a key={id} href={`#${id}`} aria-current={current === id ? 'location' : undefined}>
          <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>{desktopLabel ? <><b className="lz-partner-handheld">{label}</b><b className="lz-partner-desktop">{desktopLabel}</b></> : label}
        </a>
      ))}
    </nav>
  )
}

const MOBILE_VIEWPORT = '(width < 48rem)'

/** Paired with the fixed detail header, without making the article a tab panel. */
export function ProducerMobileChapterNav({ chapters, locale }: { chapters: Chapter[]; locale: string }) {
  const nav = useRef<HTMLElement>(null)
  const entry = useRef<{ hash: string; handled: boolean } | null>(null)
  const [current, setCurrent] = useState(chapters[0]?.id)

  useEffect(() => {
    const menu = nav.current
    const scroller = menu?.closest<HTMLElement>('[data-modal-scroll-root]')
    const article = menu?.closest<HTMLElement>('[data-partner-carnet]')
    if (!menu || !article || !scroller) return
    const header = scroller.parentElement?.querySelector<HTMLElement>(':scope > header[data-mtc-mobile-header]')
    const mobile = window.matchMedia(MOBILE_VIEWPORT)
    const sections = chapters.flatMap(({ id }) => {
      const section = document.getElementById(id)
      return section && article.contains(section) ? [section] : []
    })
    const find = (fragment: string) => sections.find(section => '#' + section.id === fragment)
    const initial = entry.current ??= { hash: window.location.hash, handled: false }
    let requested: HTMLElement | undefined
    let frame = 0
    let jump = 0

    function geometry() {
      if (!article || !menu || !scroller || !mobile.matches) return null
      const rootTop = scroller.getBoundingClientRect().top
      const inset = header ? Math.max(0, header.getBoundingClientRect().bottom - rootTop) : 0
      // Wrapped navigation remains in the document at large text/short heights.
      const sticky = scroller.clientHeight >= 416 && inset + menu.offsetHeight <= scroller.clientHeight * .35
      menu.toggleAttribute('data-producer-mobile-sticky', sticky)
      article.style.setProperty('--producer-mobile-top', inset + 'px')
      const offset = inset + (sticky ? menu.offsetHeight : 0) + 8
      article.style.setProperty('--producer-mobile-offset', offset + 'px')
      return { rootTop, offset }
    }

    function select(target: HTMLElement, focus: boolean) {
      if (!mobile.matches) return
      requested = target
      setCurrent(target.id)
      cancelAnimationFrame(jump)
      jump = requestAnimationFrame(() => {
        const g = geometry()
        if (!g || !scroller) return
        const top = scroller.scrollTop + target.getBoundingClientRect().top - g.rootTop - g.offset
        if (Math.abs(top - scroller.scrollTop) > 2) scroller.scrollTo({ top, behavior: 'instant' })
        if (focus) target.focus({ preventScroll: true })
      })
    }

    function measure() {
      frame = 0
      const g = geometry()
      if (!g || !scroller || !sections.length || requested) return
      if (!initial.handled) {
        initial.handled = true
        const target = initial.hash === window.location.hash ? find(initial.hash) : undefined
        if (target) {
          const relativeTop = target.getBoundingClientRect().top - g.rootTop
          if (scroller.scrollTop <= 3 || (relativeTop >= 0 && relativeTop < g.offset)) {
            select(target, false)
            return
          }
        }
      }
      let visible = sections[0]
      const max = scroller.scrollHeight - scroller.clientHeight
      if (max > 3 && max - scroller.scrollTop <= 3) visible = sections[sections.length - 1]
      else for (const section of sections) {
        if (section.getBoundingClientRect().top > g.rootTop + g.offset + 12) break
        visible = section
      }
      setCurrent(visible?.id)
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(measure)
    }
    function restore() {
      if (!mobile.matches) return
      const target = find(window.location.hash)
      if (target && target !== requested) select(target, false)
      else if (!target) { requested = undefined; schedule() }
    }
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      const a = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null
      const section = a ? find(a.hash) : undefined
      if (section) select(section, true)
    }
    function release() { requested = undefined }
    function keyboard(event: KeyboardEvent) {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) release()
    }
    function resize() {
      if (!mobile.matches) {
        requested = undefined
        menu?.removeAttribute('data-producer-mobile-sticky')
      } else schedule()
    }
    const observer = new ResizeObserver(schedule)
    observer.observe(scroller)
    observer.observe(menu)
    if (header) observer.observe(header)
    sections.forEach(section => observer.observe(section))
    scroller.addEventListener('scroll', schedule, { passive: true })
    scroller.addEventListener('wheel', release, { passive: true })
    scroller.addEventListener('touchmove', release, { passive: true })
    scroller.addEventListener('pointerdown', release, { passive: true })
    scroller.addEventListener('keydown', keyboard)
    menu.addEventListener('click', onClick)
    window.addEventListener('hashchange', restore)
    mobile.addEventListener('change', resize)
    schedule()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      cancelAnimationFrame(jump)
      scroller.removeEventListener('scroll', schedule)
      scroller.removeEventListener('wheel', release)
      scroller.removeEventListener('touchmove', release)
      scroller.removeEventListener('pointerdown', release)
      scroller.removeEventListener('keydown', keyboard)
      menu.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', restore)
      mobile.removeEventListener('change', resize)
      article.style.removeProperty('--producer-mobile-top')
      article.style.removeProperty('--producer-mobile-offset')
    }
  }, [chapters])

  return (
    <nav ref={nav} className="lz-producer-mobile-nav" aria-label={producerMobileCopy(locale).nav}>
      {chapters.map(({ id, label }) => (
        <a key={id} href={'#' + id} aria-current={current === id ? 'location' : undefined}>{label}</a>
      ))}
    </nav>
  )
}
