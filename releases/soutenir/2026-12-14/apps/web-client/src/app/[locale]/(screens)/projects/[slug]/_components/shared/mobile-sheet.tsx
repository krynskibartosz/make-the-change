'use client'

import { X } from 'lucide-react'
import {
  Dialog,
  DialogBackdrop,
  DialogClose,
  DialogPopup,
  DialogPortal,
  DialogTitle,
} from '@make-the-change/core/ui'
import { type PointerEvent, type ReactNode, useId, useRef, useState } from 'react'

type MobileSheetProps = {
  isOpen: boolean
  onClose: () => void
  title?: string
  desktop?: 'center' | 'side'
  editorial?: { expand: string; collapse: string; more?: string; close?: string; variant?: 'project'; startExpanded?: boolean }
  partner?: { kind: 'mission' | 'proof' | 'group'; label?: string; close: string }
  children: ReactNode
}

export function MobileSheet({ isOpen, onClose, title, desktop = 'center', editorial, partner, children }: MobileSheetProps) {
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const [offset, setOffset] = useState(0)
  const [expanded, setExpanded] = useState(editorial?.startExpanded ?? false)
  const titleRef = useRef<HTMLHeadingElement>(null)
  const scrollId = useId()
  const focusHeading = editorial?.variant === 'project' || Boolean(partner)
  const heading = title ? (
    <DialogTitle ref={focusHeading ? titleRef : undefined} tabIndex={focusHeading ? -1 : undefined} data-mtc-sheet-title className="text-base font-black text-white">{title}</DialogTitle>
  ) : null
  const scroll = useRef<HTMLDivElement>(null)
  const swallowClick = useRef(false)

  function selectLevel(value: boolean) {
    if (!value && scroll.current) scroll.current.scrollTop = 0
    setExpanded(value)
  }

  function close() {
    setExpanded(editorial?.startExpanded ?? false)
    clearDrag()
    onClose()
  }

  function clearDrag() {
    drag.current = null
    setOffset(0)
  }

  function startDrag(event: PointerEvent<HTMLSpanElement | HTMLButtonElement>) {
    if (!event.isPrimary || (!editorial && event.pointerType !== 'touch' && event.pointerType !== 'pen')) return
    swallowClick.current = false
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function moveDrag(event: PointerEvent<HTMLSpanElement | HTMLButtonElement>) {
    const start = drag.current
    if (start?.id !== event.pointerId) return
    const dy = event.clientY - start.y
    const dx = Math.abs(event.clientX - start.x)
    if (!editorial) setOffset(dy > dx ? dy : 0)
  }

  function endDrag(event: PointerEvent<HTMLSpanElement | HTMLButtonElement>) {
    const start = drag.current
    if (start?.id !== event.pointerId) return
    const dy = event.clientY - start.y
    const dx = Math.abs(event.clientX - start.x)
    clearDrag()
    if (editorial && Math.abs(dy) >= 55 && Math.abs(dy) > dx) {
      swallowClick.current = true
      selectLevel(dy < 0)
    } else if (!editorial && dy >= 84 && dy > dx) close()
  }

  return (
    <Dialog open={isOpen} onOpenChange={(v) => !v && close()}>
      <DialogPortal>
        <DialogBackdrop data-mtc-sheet-backdrop className="fixed inset-0 z-[110] bg-black/70 backdrop-blur-sm transition-opacity duration-200 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0" />
        <DialogPopup
          initialFocus={focusHeading ? titleRef : undefined}
          data-mtc-partner-sheet={partner?.kind}
          data-mtc-ui
          data-mtc-editorial-variant={editorial?.variant}
          data-mtc-project-sheet={desktop}
          data-mtc-editorial-sheet={editorial ? (expanded ? 'detail' : 'peek') : undefined}
          style={offset > 0 ? { transform: `translateY(${offset}px)`, transition: 'none' } : undefined}
          className={[
            'fixed inset-x-0 bottom-0 z-[120] mx-auto max-w-xl overflow-hidden rounded-t-3xl border border-white/10',
            'bg-background/80 shadow-[0_-20px_80px_rgba(0,0,0,0.6)] backdrop-blur-lg outline-none',
            'transition-transform duration-300 ease-out',
            'data-[ending-style]:translate-y-full data-[starting-style]:translate-y-full',
            editorial ? 'motion-reduce:transition-none max-lg:flex max-lg:flex-col max-lg:transition-[transform,height]' : '',
          ].join(' ')}
        >
          <div data-mtc-sheet-toolbar className={editorial ? 'flex shrink-0 items-center justify-between px-5 pb-2 pt-10 lg:pt-4' : 'flex items-center justify-between px-5 pb-2 pt-7 lg:pt-4'}>
            {editorial ? (
              <button
                type="button" aria-expanded={expanded} aria-controls={scrollId}
                aria-label={expanded ? editorial.collapse : editorial.expand}
                data-mtc-editorial-grip
                className="absolute left-1/2 top-0 grid h-11 w-24 -translate-x-1/2 touch-none select-none place-items-center lg:hidden"
                onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag}
                onPointerCancel={clearDrag} onLostPointerCapture={clearDrag}
                onClick={(event) => {
                  if (swallowClick.current && event.detail !== 0) { swallowClick.current = false; return }
                  selectLevel(!expanded)
                }}
              >
                <span aria-hidden="true" className="h-1 w-9 rounded-full bg-muted-foreground/50" />
              </button>
            ) : <span
              aria-hidden="true"
              data-mtc-sheet-handle
              className="absolute left-1/2 top-0 grid h-7 w-24 -translate-x-1/2 touch-none select-none place-items-center lg:hidden"
              onPointerDown={startDrag}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={clearDrag}
              onLostPointerCapture={clearDrag}
            >
              <span data-mtc-sheet-grip className="h-1 w-9 rounded-full bg-muted-foreground/50" />
            </span>}
            {partner && heading ? (
              <div className="lz-partner-sheet-heading">
                {partner.label && <p className="lz-partner-sheet-kicker">{partner.label}</p>}
                {heading}
              </div>
            ) : heading ?? <span />}
            <DialogClose
              render={(props) => (
                <button
                  {...props}
                  type="button"
                  aria-label={partner?.close ?? editorial?.close ?? 'Fermer'}
                  data-mtc-sheet-close
                  className={`flex ${editorial ? 'h-11 w-11 lg:h-7 lg:w-7' : 'h-7 w-7'} shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-white/35 transition-colors hover:bg-white/10 hover:text-white/60`}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            />
          </div>

          <div ref={scroll} id={editorial ? scrollId : undefined} tabIndex={partner ? 0 : undefined} data-mtc-sheet-scroll className={`max-h-[78dvh] overflow-y-auto overscroll-contain px-5 pb-[max(2rem,env(safe-area-inset-bottom))] ${editorial ? 'min-h-0 max-lg:flex-1 max-lg:max-h-none' : ''}`}>
            {children}
          </div>
          {editorial?.more && (
            <div data-mtc-editorial-action>
              <button type="button" aria-expanded={expanded} aria-controls={scrollId}
                onClick={() => selectLevel(!expanded)}>
                {expanded ? editorial.collapse : editorial.more}
              </button>
            </div>
          )}
        </DialogPopup>
      </DialogPortal>
    </Dialog>
  )
}
