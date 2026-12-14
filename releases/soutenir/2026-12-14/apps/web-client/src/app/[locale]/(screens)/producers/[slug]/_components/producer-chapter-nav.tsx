'use client'

import { useEffect, useRef, useState } from 'react'
import { OrganizationLogo } from '@/components/lisiaro/organization-logo'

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
