'use client'

import { ArrowLeft, ArrowRight, ArrowUpRight, Expand, X } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent } from 'react'
import type { PartnerGalleryPhoto } from './partner-gallery-data'

export const partnerGalleryCopy = {
  fr: { title: 'En images', intro: 'Des photos publiées par le partenaire, pour voir ses gestes et ses lieux de travail.', open: 'Agrandir', close: 'Fermer les photos', previous: 'Photo précédente', next: 'Photo suivante', published: 'Image publiée par', failed: 'La photo ne peut pas être affichée.' },
  en: { title: 'In pictures', intro: 'Photos published by the partner showing its work and workplaces.', open: 'Enlarge', close: 'Close photos', previous: 'Previous photo', next: 'Next photo', published: 'Image published by', failed: 'This photo could not be displayed.' },
  nl: { title: 'In beeld', intro: 'Foto’s die de partner heeft gepubliceerd en die het werk en de werkplekken tonen.', open: 'Vergroten', close: 'Foto’s sluiten', previous: 'Vorige foto', next: 'Volgende foto', published: 'Beeld gepubliceerd door', failed: 'Deze foto kan niet worden weergegeven.' },
}

export function PartnerPhotoGallery({ photos, name, locale }: { photos: PartnerGalleryPhoto[]; name: string; locale: string }) {
  const t = partnerGalleryCopy[locale === 'en' || locale === 'nl' ? locale : 'fr']
  const titleId = useId()
  const dialog = useRef<HTMLDialogElement>(null)
  const dismiss = useRef<HTMLButtonElement>(null)
  const opener = useRef<HTMLButtonElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const [failed, setFailed] = useState<string[]>([])
  if (photos.length < 2) return null

  const selected = index === null ? undefined : photos[index]
  const move = (step: number) => setIndex(current => current === null ? null : (current + step + photos.length) % photos.length)
  function show(i: number, button: HTMLButtonElement) {
    const node = dialog.current
    if (!node || node.open) return
    opener.current = button
    setIndex(i)
    node.showModal()
    dismiss.current?.focus({ preventScroll: true })
  }
  function closed() {
    setIndex(null)
    const button = opener.current
    if (button?.isConnected) button.focus({ preventScroll: true })
  }
  function keyboard(event: KeyboardEvent<HTMLDialogElement>) {
    // Dismiss only the photo dialog, not the parent fiche.
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      event.currentTarget.close()
      return
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault()
      move(event.key === 'ArrowLeft' ? -1 : 1)
    } else if (event.key === 'Tab') {
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'))
      if (!controls.length) return
      event.preventDefault()
      const current = controls.indexOf(document.activeElement as HTMLElement)
      const next = current < 0 ? (event.shiftKey ? controls.length - 1 : 0)
        : (current + (event.shiftKey ? -1 : 1) + controls.length) % controls.length
      controls[next]?.focus({ preventScroll: true })
    }
  }

  return (
    <>
      <p className="lz-partner-photos-intro">{t.intro}</p>
      <ul className="lz-partner-photos-grid">
        {photos.map((photo, i) => (
          <li key={photo.src}>
            <button type="button" aria-haspopup="dialog" aria-label={`${t.open} : ${photo.label}`} onClick={event => show(i, event.currentTarget)}>
              <img src={photo.src} alt="" loading="lazy" decoding="async" />
              <span data-lz-photo-caption>{photo.label}<Expand size={16} data-lz-photo-inline-icon aria-hidden="true" /></span>
              <span data-lz-photo-open aria-hidden="true"><Expand size={16} />{t.open}</span>
            </button>
          </li>
        ))}
      </ul>
      <dialog ref={dialog} className="lz-partner-photos-dialog" data-lz-partner-photo-dialog aria-labelledby={titleId} onClose={closed} onKeyDown={keyboard}>
        <header>
          <h3 id={titleId}>{t.title} · {name}</h3>
          <button type="button" ref={dismiss} aria-label={t.close} onClick={() => dialog.current?.close()}><X size={19} aria-hidden="true" /></button>
        </header>
        {selected && (
          <>
            <figure>
              {failed.includes(selected.src) ? <p role="status">{t.failed}</p> : <img key={selected.src} src={selected.src} alt={selected.label} onError={() => setFailed(items => [...items, selected.src])} />}
              <figcaption>
                <span aria-live="polite">{index! + 1} / {photos.length} · {selected.label}</span>
                <div>{t.published} <a href={selected.source} target="_blank" rel="noopener noreferrer">{selected.publisher}<ArrowUpRight size={14} aria-hidden="true" /></a></div>
              </figcaption>
            </figure>
            <footer>
              <button type="button" aria-label={t.previous} onClick={() => move(-1)}><ArrowLeft size={19} aria-hidden="true" /></button>
              <button type="button" aria-label={t.next} onClick={() => move(1)}><ArrowRight size={19} aria-hidden="true" /></button>
            </footer>
          </>
        )}
      </dialog>
    </>
  )
}
