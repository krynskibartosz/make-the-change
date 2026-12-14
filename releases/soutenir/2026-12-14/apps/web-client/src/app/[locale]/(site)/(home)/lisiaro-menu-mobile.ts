export function attachLisiaroMobileMenu(root: HTMLElement, signal: AbortSignal) {
  const panel = root.querySelector<HTMLDialogElement>('#lisiaro-mobile-menu')
  const compact = root.querySelector<HTMLDetailsElement>('.top-menu')
  const opener = compact?.querySelector<HTMLElement>('summary')
  const closeButton = panel?.querySelector<HTMLButtonElement>('[data-mobile-menu-close]')
  if (!panel || !compact || !opener || !closeButton || typeof panel.showModal !== 'function') return
  const phone = matchMedia('(max-width:760px), (max-width:1023px) and (hover: none) and (pointer: coarse)')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let restoreFocus = true
  let scrollPosition: { x: number; y: number } | null = null
  let closeTimer: number | undefined

  const lockScroll = () => {
    scrollPosition = { x: window.scrollX, y: window.scrollY }
    document.body.style.setProperty('--lzh-mobile-scroll-top', `${-scrollPosition.y}px`)
    document.body.setAttribute('data-lisiaro-menu-lock', '')
  }

  const releaseScroll = (restore: boolean) => {
    const last = scrollPosition
    if (!last) return
    scrollPosition = null
    document.body.removeAttribute('data-lisiaro-menu-lock')
    document.body.style.removeProperty('--lzh-mobile-scroll-top')
    if (restore) window.scrollTo({ left: last.x, top: last.y, behavior: 'instant' })
  }

  const updateTrigger = () => {
    if (phone.matches) {
      opener.setAttribute('aria-controls', panel.id)
      opener.setAttribute('aria-haspopup', 'dialog')
      opener.setAttribute('aria-expanded', String(panel.open))
    } else {
      opener.removeAttribute('aria-controls')
      opener.removeAttribute('aria-haspopup')
      opener.removeAttribute('aria-expanded')
    }
  }

  const finishClose = () => {
    window.clearTimeout(closeTimer)
    if (!panel.open) return
    // Restore while the opaque top layer still covers the page.
    releaseScroll(root.isConnected && !signal.aborted)
    panel.close()
    panel.removeAttribute('data-closing')
    updateTrigger()
  }

  const requestClose = () => {
    if (!panel.open || panel.hasAttribute('data-closing')) return
    if (reduce.matches || panel.querySelector('.lz-mobile-menu-content')?.getAnimations?.().some(a => a.playState === 'running')) {
      finishClose()
      return
    }
    panel.setAttribute('data-closing', '')
    closeTimer = window.setTimeout(finishClose, 175)
  }

  opener.addEventListener('click', event => {
    if (!phone.matches) return
    event.preventDefault()
    if (panel.open) return
    compact.open = false
    restoreFocus = true
    lockScroll()
    panel.showModal()
    updateTrigger()
    closeButton.focus({ preventScroll: true })
  }, { signal })
  closeButton.addEventListener('click', requestClose, { signal })
  panel.addEventListener('animationend', event => {
    if (event.animationName === 'lzh-mobile-content-out') finishClose()
  }, { signal })
  panel.addEventListener('cancel', event => {
    event.preventDefault()
    requestClose()
  }, { signal })
  panel.addEventListener('close', () => {
    if (panel.open) return
    releaseScroll(root.isConnected)
    updateTrigger()
    if (!restoreFocus || signal.aborted) return
    if (compact.getClientRects().length > 0) {
      compact.removeAttribute('data-menu-obstructed')
      opener.focus({ preventScroll: true })
    } else {
      root.querySelector<HTMLElement>('.top .links a')?.focus({ preventScroll: true })
    }
  }, { signal })
  panel.addEventListener('click', event => {
    if (!(event.target instanceof Element) || !event.target.closest('a[href]')) return
    const primary = event instanceof MouseEvent && !event.metaKey && !event.ctrlKey && !event.altKey && !event.shiftKey
    if (!primary) return
    restoreFocus = false
    finishClose()
  }, { signal })
  phone.addEventListener('change', () => {
    if (!phone.matches && panel.open) finishClose()
    updateTrigger()
  }, { signal })
  window.addEventListener('pageshow', event => { if (event.persisted && panel.open) finishClose() }, { signal })
  signal.addEventListener('abort', () => {
    finishClose()
    releaseScroll(false)
    opener.removeAttribute('aria-controls')
    opener.removeAttribute('aria-haspopup')
    opener.removeAttribute('aria-expanded')
  }, { once: true })
  updateTrigger()
}
