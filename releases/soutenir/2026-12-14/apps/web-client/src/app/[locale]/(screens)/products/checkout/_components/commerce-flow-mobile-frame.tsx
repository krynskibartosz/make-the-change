'use client'

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import './commerce-flow-mobile-frame.css'

const handheld = '(width < 64rem)'
const roomyHandheld = '(width < 64rem) and (height >= 32rem)'
const isSupportSurface = () => document.documentElement.dataset.lisiaro === 'support'
const mobileSnapshot = () => isSupportSurface() && window.matchMedia(handheld).matches
const pinnedSnapshot = () => isSupportSurface() && window.matchMedia(roomyHandheld).matches
const serverSnapshot = () => false
function observeViewport(onChange: () => void) {
  const view = window.matchMedia(handheld)
  const roomyView = window.matchMedia(roomyHandheld)
  view.addEventListener('change', onChange)
  roomyView.addEventListener('change', onChange)
  return () => {
    view.removeEventListener('change', onChange)
    roomyView.removeEventListener('change', onChange)
  }
}

const MobileActionSlot = createContext<HTMLDivElement | null>(null)
const scrollNames = { fr: 'Contenu de la simulation', en: 'Simulation content', nl: 'Inhoud van de simulatie' }

/** A scoped shop frame: the desktop layout and short-view action stay in their original flow. */
export function CommerceFlowMobileFrame({ stage, locale, header, children }: {
  stage: 'cart' | 'review' | 'done'
  locale: string
  header: ReactNode
  children: ReactNode
}) {
  const mobile = useSyncExternalStore(observeViewport, mobileSnapshot, serverSnapshot)
  const pinned = useSyncExternalStore(observeViewport, pinnedSnapshot, serverSnapshot)
  const [actionSlot, setActionSlot] = useState<HTMLDivElement | null>(null)
  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  return (
    <MobileActionSlot.Provider value={pinned ? actionSlot : null}>
      <div data-lz-commerce-mobile-frame={stage}>
        {header}
        <div
          data-lz-commerce-mobile-scroll
          role={mobile ? 'region' : undefined}
          aria-label={mobile ? scrollNames[language] : undefined}
          tabIndex={mobile ? 0 : undefined}
        >
          {children}
        </div>
        <div ref={setActionSlot} data-lz-commerce-mobile-footer />
      </div>
    </MobileActionSlot.Provider>
  )
}

/** Keep one action with the existing handlers, not separate desktop/mobile copies. */
export function CommerceFlowMobileAction({ children }: { children: ReactNode }) {
  const slot = useContext(MobileActionSlot)
  return slot ? createPortal(children, slot) : <>{children}</>
}
