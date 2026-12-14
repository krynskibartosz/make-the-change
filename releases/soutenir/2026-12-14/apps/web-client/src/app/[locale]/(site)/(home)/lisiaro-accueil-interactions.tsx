'use client'

import { useEffect } from 'react'
import { reefRestorationFrHref } from '@/lib/lisiaro/reef-restoration'
import { attachFooterWave } from './lisiaro-footer-wave'
import { attachReefParallax } from './lisiaro-hero-parallax'
import { attachLisiaroMobileMenu } from './lisiaro-menu-mobile'
import { attachFloatingNavigation } from './lisiaro-menu-flottant'

export function AccueilInteractions() {
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-lisiaro-home-final]')
    if (!root) return
    const c = new AbortController()
    const signal = c.signal
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const touch = matchMedia('(pointer: coarse)')
    const pictorial = root.querySelector<HTMLButtonElement>('.mode')
    const photo = root.querySelector<HTMLElement>('#photo')
    const diagram = root.querySelector<HTMLElement>('#diagramme')
    const title = root.querySelector('#cap-title')
    const note = root.querySelector('#cap-note')
    const label = root.querySelector('#mode-label')
    const status = root.querySelector('#status')
    const fieldLink = root.querySelector<HTMLAnchorElement>('#hero-reef-field-link')
    const fieldLabel = fieldLink?.querySelector('span')
    const fieldArrow = fieldLink?.querySelector('[aria-hidden]')
    let shown = false
    let fade: Animation | null = null

    function settle() {
      fade?.cancel()
      fade = null
      if (photo) photo.hidden = shown
      if (diagram) diagram.hidden = !shown
    }

    if (pictorial && photo && diagram && title && note && label && status) {
      pictorial.hidden = false
      pictorial.addEventListener('click', () => {
        const from = diagram.hidden ? 0 : Number(getComputedStyle(diagram).opacity)
        shown = !shown
        photo.setAttribute('aria-hidden', String(shown))
        diagram.setAttribute('aria-hidden', String(!shown))
        title.textContent = shown ? 'Des fragments fixés à une structure' : 'Restauration corallienne'
        note.textContent = shown ? 'Le support tient les fragments en place.' : 'Image de contexte · Date non établie'
        label.textContent = shown ? 'Revenir à l’image' : 'Voir l’illustration'
        status.textContent = shown ? 'Illustration de la restauration affichée.' : 'Image de contexte affichée.'
        if (fieldLink && fieldLabel && fieldArrow) {
          fieldLink.href = shown ? reefRestorationFrHref : '#cilik'
          fieldLabel.textContent = shown ? 'Comprendre la restauration' : 'Sur le terrain à Cilik'
          fieldArrow.textContent = shown ? '→' : '↓'
        }
        const finish = shown ? 1 : 0
        if (reduced.matches || typeof diagram.animate !== 'function' || Math.abs(from - finish) < .015) {
          settle()
          return
        }
        fade?.cancel()
        photo.hidden = false
        diagram.hidden = false
        const current = diagram.animate([{ opacity: from }, { opacity: finish }], {
          duration: touch.matches ? 150 : 190, easing: 'cubic-bezier(.2,0,0,1)', fill: 'forwards',
        })
        fade = current
        current.onfinish = () => { if (fade === current) settle() }
      }, { signal })
    }

    const clearLandings = () => root.querySelectorAll('[data-arrival]').forEach(x => x.removeAttribute('data-arrival'))
    root.querySelectorAll<HTMLAnchorElement>('.locator a[href^="#"]').forEach(link => {
      link.addEventListener('click', ev => {
        if (reduced.matches || ev.button || ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return
        const id = link.hash
        requestAnimationFrame(() => {
          if (signal.aborted || reduced.matches || location.hash !== id) return
          const section = root.querySelector(id)
          if (!section || section.hasAttribute('data-arrival')) return
          clearLandings()
          section.setAttribute('data-arrival', '')
        })
      }, { signal })
    })
    root.querySelectorAll<HTMLElement>('#cilik,#antsirabe,#sassari').forEach(section => {
      section.addEventListener('animationend', e => {
        if (e.animationName === 'landing-cue') section.removeAttribute('data-arrival')
      }, { signal })
    })
    reduced.addEventListener('change', () => { if (reduced.matches) { settle(); clearLandings() } }, { signal })

    const territories = root.querySelector<HTMLElement>('#terrains')
    const map = territories?.querySelector<HTMLDetailsElement>('.locator-shell')
    const mobileMap = matchMedia('(max-width:760px)')
    let mobileOpen = false
    const refreshMap = () => { if (map) map.open = !mobileMap.matches || mobileOpen }
    map?.querySelector('summary')?.addEventListener('click', () => { if (mobileMap.matches) mobileOpen = !map.open }, { signal })
    mobileMap.addEventListener('change', refreshMap, { signal })
    refreshMap()

    const targets = { cilik: '1', antsirabe: '2', sassari: '3' } as const
    const refreshPlace = () => {
      const hash = location.hash.slice(1)
      const place = Object.hasOwn(targets, hash) ? targets[hash as keyof typeof targets] : ''
      if (territories) territories.dataset.place = place
      for (const link of territories?.querySelectorAll<HTMLElement>('[data-stop]') ?? []) {
        if (link.dataset.stop === place) link.setAttribute('aria-current', 'location')
        else link.removeAttribute('aria-current')
      }
    }
    window.addEventListener('hashchange', () => {
      root.querySelectorAll('[data-arrival]:not(:target)').forEach(x => x.removeAttribute('data-arrival'))
      refreshPlace()
    }, { signal })
    refreshPlace()

    attachFloatingNavigation(root, signal)
    attachLisiaroMobileMenu(root, signal)
    attachFooterWave(root, signal)
    attachReefParallax(root, signal)
    return () => { c.abort(); fade?.cancel() }
  }, [])

  return null
}
