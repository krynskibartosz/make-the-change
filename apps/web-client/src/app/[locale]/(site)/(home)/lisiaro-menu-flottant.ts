/** Reuses the native details menu at both positions, including on mobile. */
export function attachFloatingNavigation(root: HTMLElement, signal: AbortSignal) {
  const header = root.querySelector<HTMLElement>('.top')
  const menu = header?.querySelector<HTMLDetailsElement>('.top-menu')
  const summary = menu?.querySelector<HTMLElement>('summary')
  if (!header || !menu || !summary) return

  const desktop = matchMedia('(min-width:1024px)')
  const controls = Array.from(root.querySelectorAll<HTMLElement>(
    'main button, #section button, #section summary, #section .cta, #section .cap-actions a, #section .cap-jump, #section .locator-links a, #section .end-return',
  ))
  const obstacles = new Set<Element>()
  let active = false
  let guard: IntersectionObserver | undefined

  const renderGuard = () => {
    const hasFocus = menu.contains(document.activeElement)
    menu.toggleAttribute('data-menu-obstructed', active && !menu.open && !hasFocus && obstacles.size > 0)
  }

  const watchGuard = () => {
    guard?.disconnect()
    obstacles.clear()
    if (!active || signal.aborted || !('IntersectionObserver' in window)) {
      renderGuard()
      return
    }

    // Only watch the small button footprint, not the entire viewport. No scroll listener.
    const box = summary.getBoundingClientRect()
    const inset = [
      Math.max(0, box.top - 4),
      Math.max(0, innerWidth - box.right - 4),
      Math.max(0, innerHeight - box.bottom - 4),
      Math.max(0, box.left - 4),
    ]
    guard = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) obstacles.add(entry.target)
        else obstacles.delete(entry.target)
      }
      renderGuard()
    }, { rootMargin: inset.map(px => `${-px}px`).join(' ') })
    controls.forEach(control => guard?.observe(control))
    renderGuard()
  }

  const updatePosition = () => {
    if (document.body.hasAttribute('data-lisiaro-menu-lock')) return
    const clipped = header.getBoundingClientRect().bottom <= 0
    if (clipped === active) return
    active = clipped
    if (!active) {
      const wasFocused = menu.contains(document.activeElement)
      menu.open = false
      menu.removeAttribute('data-menu-floating')
      if (wasFocused) {
        const target = desktop.matches ? header.querySelector<HTMLElement>('.links a') : summary
        target?.focus({ preventScroll: true })
      }
    } else {
      menu.setAttribute('data-menu-floating', '')
    }
    watchGuard()
  }

  menu.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || !menu.open) return
    event.preventDefault()
    menu.open = false
    summary.focus({ preventScroll: true })
  }, { signal })
  menu.addEventListener('toggle', renderGuard, { signal })
  document.addEventListener('click', event => {
    if (menu.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false
  }, { signal })
  document.addEventListener('focusin', event => {
    if (menu.open && event.target instanceof Node && !menu.contains(event.target)) menu.open = false
    renderGuard()
  }, { signal })
  desktop.addEventListener('change', () => {
    if (desktop.matches && !active) menu.open = false
  }, { signal })
  window.addEventListener('resize', () => { updatePosition(); watchGuard() }, { signal })

  if (!('IntersectionObserver' in window)) return
  const observer = new IntersectionObserver(updatePosition)
  observer.observe(header)
  updatePosition()
  signal.addEventListener('abort', () => { observer.disconnect(); guard?.disconnect() }, { once: true })
}
