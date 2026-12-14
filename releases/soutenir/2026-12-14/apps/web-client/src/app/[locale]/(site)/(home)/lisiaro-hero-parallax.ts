/** Only the first reef photo moves, inside its original crop. */
export function attachReefParallax(root: HTMLElement, signal: AbortSignal) {
  const stage = root.querySelector<HTMLElement>('#visuel')
  const photo = stage?.querySelector<HTMLImageElement>('#photo > img')
  if (!stage || !photo || !('IntersectionObserver' in window)) return

  const allowed = matchMedia('(min-width:1024px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)')
  let watcher: IntersectionObserver | undefined
  let frame = 0
  let last = -1

  const draw = () => {
    frame = 0
    // Allow the reef to drift down by up to 16px as the page itself moves up.
    const delta = Math.round(Math.max(0, Math.min(16, window.scrollY * 0.04)) * 10) / 10
    if (delta === last) return
    last = delta
    photo.style.setProperty('--reef-drift', `${delta}px`)
  }

  const queue = () => {
    if (!frame) frame = requestAnimationFrame(draw)
  }

  const stop = () => {
    window.removeEventListener('scroll', queue)
    if (frame) cancelAnimationFrame(frame)
    frame = 0
  }

  const configure = () => {
    watcher?.disconnect()
    stop()
    last = -1
    photo.style.removeProperty('--reef-drift')
    if (!allowed.matches || signal.aborted) {
      stage.removeAttribute('data-reef-parallax')
      return
    }
    stage.setAttribute('data-reef-parallax', '')
    watcher = new IntersectionObserver(([entry]) => {
      if (!entry || !allowed.matches || signal.aborted) return
      if (!entry.isIntersecting) {
        stop()
        return
      }
      window.addEventListener('scroll', queue, { passive: true })
      queue()
    })
    watcher.observe(stage)
  }

  allowed.addEventListener('change', configure, { signal })
  signal.addEventListener('abort', configure, { once: true })
  configure()
}
