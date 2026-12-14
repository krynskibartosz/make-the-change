/** A decorative edge only. The footer itself and all its controls remain in document flow. */
export function attachFooterWave(root: HTMLElement, signal: AbortSignal) {
  const footer = root.querySelector<HTMLElement>('.end-footer')
  const wave = footer?.querySelector<SVGSVGElement>('[data-footer-wave]')
  const shape = wave?.querySelector('path')
  const line = wave?.querySelector('path + path')
  if (!footer || !wave || !shape || !line || !('IntersectionObserver' in window)) return

  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const contrast = matchMedia('(forced-colors: active), (prefers-contrast: more)')
  let near = false
  let frame = 0
  let previous = -1
  const allowed = () => !reduced.matches && !contrast.matches

  const updateCurve = () => {
    frame = 0
    if (!near || !allowed() || signal.aborted) return
    const top = footer.getBoundingClientRect().top
    const progress = Math.max(0, Math.min(1, (innerHeight * .98 - top) / (innerHeight * .26)))
    const eased = progress * progress * (3 - 2 * progress)
    const amplitude = Math.round((1 - eased) * 55 * 4) / 4
    if (amplitude === previous) return
    previous = amplitude
    const crest = 64 - amplitude
    const edge = `M0 64 C235 64 335 ${crest} 600 ${crest} S965 64 1200 64`
    shape.setAttribute('d', edge + ' V65 H0 Z')
    line.setAttribute('d', edge)
    footer.dataset.footerCurve = String(amplitude)
  }
  const queue = () => { if (!frame) frame = requestAnimationFrame(updateCurve) }
  const stop = () => {
    window.removeEventListener('scroll', queue)
    if (frame) cancelAnimationFrame(frame)
    frame = 0
  }
  const refresh = () => {
    stop()
    footer.toggleAttribute('data-footer-wave-active', allowed())
    if (near && allowed()) {
      window.addEventListener('scroll', queue, { passive: true, signal })
      queue()
    }
  }

  const observer = new IntersectionObserver(([entry]) => {
    near = Boolean(entry?.isIntersecting)
    refresh()
  }, { rootMargin: '0px 0px 96px 0px' })
  observer.observe(footer)
  reduced.addEventListener('change', refresh, { signal })
  contrast.addEventListener('change', refresh, { signal })
  window.addEventListener('resize', queue, { signal, passive: true })
  signal.addEventListener('abort', () => { stop(); observer.disconnect() }, { once: true })
  refresh()
}
