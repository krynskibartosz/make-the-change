type DockRect = Pick<DOMRectReadOnly, 'left' | 'right' | 'top' | 'bottom'>
const desktop = '(min-width: 48rem) and (min-height: 36rem) and (hover: hover) and (pointer: fine)'
const safety = '(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)'

const projectLayout = '[data-mtc-project-desktop-layout]'
const projectPhoto = '[data-mtc-wide-project-hero] > [data-mtc-media]'
const cataloguePhoto = '[data-mtc-project-image]'
const photoOverlay = '[data-lisiaro-media-credit], [data-project-gallery-label], [data-lisiaro-glass-exclude]'

export function photoWindow(dock: DockRect, photo: DockRect, overlays: readonly DockRect[]) {
  // The entire height must be behind the navigation; don't reveal adjacent text.
  if (photo.top > dock.top - 2 || photo.bottom < dock.bottom + 2) return null
  const left = Math.max(dock.left, photo.left + 1)
  const right = Math.min(dock.right, photo.right - 1)
  if (right - left < 144) return null
  if (overlays.some(rect => rect.bottom > dock.top && rect.top < dock.bottom && rect.right > left && rect.left < right)) return null
  return { start: Math.ceil(left - dock.left), end: Math.floor(right - dock.left) }
}

function visible(element: HTMLElement) {
  const rect = element.getBoundingClientRect()
  return rect.width > 0 && rect.height > 0
}

export function installSupportPhotoChrome(nav: HTMLElement, catalogue: boolean) {
  const detail = catalogue ? null : nav.closest<HTMLElement>('[data-mtc-desktop-detail]')
  const root = catalogue ? nav.closest<HTMLElement>('[data-mtc-wide-tabs]') : detail
  const chrome = catalogue ? nav : nav.closest<HTMLElement>('[data-mtc-desktop-detail-chrome]')
  if (!root || !chrome ||
      !(CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)'))) return

  const desktopMedia = matchMedia(desktop)
  const blocked = matchMedia(safety)
  let scroller: HTMLElement | null = null
  let frames: HTMLElement[] = []
  let frame = 0
  let previousHeight = 0
  let previousWindow = ''
  let watching = false
  let active = false
  const resize = new ResizeObserver(() => queue())
  const mutation = new MutationObserver(() => refresh())
  const layoutOn = () => {
    if (!detail || !scroller || !chrome) return
    const height = chrome.offsetHeight
    if (height < 60 || height > 148) return
    if (previousHeight !== height) {
      previousHeight = height
      detail.style.setProperty('--mtc-photo-chrome-height', `${height}px`)
    }
    detail.dataset.mtcPhotoChromeLayout = ''
  }
  const clearWindow = () => {
    if (previousWindow === '') return
    previousWindow = ''
    delete chrome.dataset.mtcPhotoChromeActive
    chrome.style.removeProperty('--mtc-photo-chrome-start')
    chrome.style.removeProperty('--mtc-photo-chrome-end')
  }
  function sync() {
    frame = 0
    if (!active || !chrome || !root) return
    if (!visible(chrome) || (catalogue && root.querySelector('[data-mtc-map-active]'))) {
      clearWindow()
      return
    }
    if (detail && scroller && frames.length > 0) layoutOn()
    const header = chrome.getBoundingClientRect()
    const focused = document.activeElement
    // Avoid occluding a keyboard-focused image or credit with a transparent layer.
    for (const media of frames) {
      const image = media.querySelector<HTMLImageElement>('img')
      if (!image?.complete || !image.naturalWidth || (focused?.matches(':focus-visible') && media.contains(focused))) continue
      const rect = media.getBoundingClientRect()
      if (rect.top > header.top - 2 || rect.bottom < header.bottom + 2) continue
      const occluders = Array.from(media.querySelectorAll<HTMLElement>(photoOverlay), el => el.getBoundingClientRect())
      const aperture = photoWindow(header, rect, occluders)
      if (!aperture) continue
      const key = `${aperture.start}:${aperture.end}`
      if (previousWindow !== key) {
        previousWindow = key
        chrome.style.setProperty('--mtc-photo-chrome-start', `${aperture.start}px`)
        chrome.style.setProperty('--mtc-photo-chrome-end', `${aperture.end}px`)
        chrome.dataset.mtcPhotoChromeActive = ''
      }
      return
    }
    clearWindow()
  }
  function queue() {
    if (active && !frame) frame = requestAnimationFrame(sync)
  }
  function refresh() {
    if (!root || !chrome || !active) return
    const nextScroller = catalogue ? null : root.querySelector<HTMLElement>(projectLayout)
    const source = catalogue ? root.querySelector<HTMLElement>('[data-lisiaro-project-catalogue]') : nextScroller
    const next = Array.from(source?.querySelectorAll<HTMLElement>(catalogue ? cataloguePhoto : projectPhoto) ?? [])
    if (scroller !== nextScroller) {
      scroller?.removeEventListener('scroll', queue)
      scroller = nextScroller
      scroller?.addEventListener('scroll', queue, { passive: true })
    }
    if (frames.length !== next.length || frames.some((item, i) => item !== next[i])) {
      for (const item of frames) resize.unobserve(item)
      frames = next
      for (const item of frames) resize.observe(item)
    }
    if (!catalogue && !frames.length && detail) {
      delete detail.dataset.mtcPhotoChromeLayout
      detail.style.removeProperty('--mtc-photo-chrome-height')
      previousHeight = 0
    }
    queue()
  }
  function reconcile() {
    if (!root || !chrome) return
    active = desktopMedia.matches && !blocked.matches
    if (active && !watching) {
      watching = true
      resize.observe(chrome)
      mutation.observe(root, { childList: true, subtree: true })
      root.addEventListener('load', queue, true)
      root.addEventListener('focusin', queue)
      root.addEventListener('focusout', queue)
      if (catalogue) window.addEventListener('scroll', queue, { passive: true })
      resize.observe(root)
      refresh()
    } else if (!active && watching) {
      stop()
    }
  }
  function stop() {
    watching = false
    active = false
    if (frame) cancelAnimationFrame(frame)
    frame = 0
    resize.disconnect()
    mutation.disconnect()
    root?.removeEventListener('load', queue, true)
    root?.removeEventListener('focusin', queue)
    root?.removeEventListener('focusout', queue)
    if (catalogue) window.removeEventListener('scroll', queue)
    scroller?.removeEventListener('scroll', queue)
    scroller = null
    frames = []
    clearWindow()
    if (detail) {
      delete detail.dataset.mtcPhotoChromeLayout
      detail.style.removeProperty('--mtc-photo-chrome-height')
    }
    previousHeight = 0
  }
  desktopMedia.addEventListener('change', reconcile)
  blocked.addEventListener('change', reconcile)
  reconcile()
  return () => {
    desktopMedia.removeEventListener('change', reconcile)
    blocked.removeEventListener('change', reconcile)
    stop()
  }
}
