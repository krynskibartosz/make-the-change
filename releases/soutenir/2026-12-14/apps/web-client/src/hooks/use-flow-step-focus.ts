'use client'

import { useEffect, useRef } from 'react'

export function useFlowStepFocus(step: string, { resetDesktopScroll = false } = {}) {
  const track = useRef<HTMLDivElement>(null)
  const previousStep = useRef(step)

  useEffect(() => {
    if (previousStep.current === step) return
    previousStep.current = step
    const activeStep = track.current?.querySelector<HTMLElement>('[data-flow-step]:not([inert])')
    if (resetDesktopScroll && window.matchMedia('(min-width: 64rem)').matches) {
      const dialogScroller = track.current?.closest('.mtc-checkout-route-dialog [data-modal-scroll-root]')
      if (dialogScroller) dialogScroller.scrollTop = 0
      else window.scrollTo({ top: 0, behavior: 'instant' })
    }
    activeStep?.focus({ preventScroll: true })
  }, [step, resetDesktopScroll])

  return track
}
