'use client'

import { ImagePlus, LoaderCircle, UserRound } from 'lucide-react'
import { useLocale } from 'next-intl'
import { useRouter } from 'next/navigation'
import { type ChangeEvent, useEffect, useId, useRef, useState } from 'react'
import styles from './avatar-editor.module.css'
import { notifyProfilePortraitChanged } from '@/lib/support-pilot/avatar-events'

const endpoint = '/api/profile/portrait'
const formats = ['image/jpeg', 'image/png', 'image/webp']
const maxBytes = 4 * 1024 * 1024

type ErrorKey = 'unsupported' | 'tooLarge' | 'invalid' | 'auth' | 'unavailable'
const copy = {
  fr: {
    title: 'Photo de profil', types: 'JPG, PNG ou WebP, 4 Mo maximum. La photo peut être redimensionnée lors de l’enregistrement.',
    choose: 'Choisir une photo', replace: 'Choisir une autre photo', save: 'Enregistrer la photo', cancel: 'Annuler',
    saving: 'Enregistrement en cours…', saved: 'Photo de profil enregistrée.', selected: 'Aperçu de la nouvelle photo',
    current: 'Photo de profil actuelle', missing: 'Aucune photo de profil affichée', disabled: 'La modification de la photo n’est pas disponible pour ce compte.',
    unsupported: 'Choisissez une image JPG, PNG ou WebP.', tooLarge: 'La photo dépasse 4 Mo. Choisissez une image plus légère.',
    invalid: 'Cette image ne peut pas être enregistrée. Essayez un autre fichier.',
    auth: 'Votre session a expiré. Reconnectez-vous avant d’enregistrer.',
    unavailable: 'L’enregistrement n’a pas pu être confirmé. Rechargez la page avant de réessayer.',
  },
  en: {
    title: 'Profile photo', types: 'JPG, PNG or WebP, up to 4 MB. Your photo may be resized when saved.',
    choose: 'Choose a photo', replace: 'Choose a different photo', save: 'Save photo', cancel: 'Cancel',
    saving: 'Saving photo…', saved: 'Profile photo saved.', selected: 'Preview of the new photo',
    current: 'Current profile photo', missing: 'No profile photo displayed', disabled: 'Photo editing is not available for this account.',
    unsupported: 'Choose a JPG, PNG or WebP image.', tooLarge: 'This image exceeds 4 MB. Choose a smaller file.',
    invalid: 'This image could not be saved. Try another file.',
    auth: 'Your session has expired. Sign in again before saving.',
    unavailable: 'The save could not be confirmed. Reload the page before trying again.',
  },
  nl: {
    title: 'Profielfoto', types: 'JPG, PNG of WebP, maximaal 4 MB. De foto kan kleiner worden gemaakt bij het opslaan.',
    choose: 'Kies een foto', replace: 'Kies een andere foto', save: 'Foto opslaan', cancel: 'Annuleren',
    saving: 'Foto wordt opgeslagen…', saved: 'Profielfoto opgeslagen.', selected: 'Voorbeeld van de nieuwe foto',
    current: 'Huidige profielfoto', missing: 'Geen profielfoto weergegeven', disabled: 'Voor dit account kun je geen profielfoto wijzigen.',
    unsupported: 'Kies een JPG-, PNG- of WebP-afbeelding.', tooLarge: 'Deze afbeelding is groter dan 4 MB. Kies een kleiner bestand.',
    invalid: 'Deze afbeelding kan niet worden opgeslagen. Probeer een ander bestand.',
    auth: 'Je sessie is verlopen. Log opnieuw in voordat je opslaat.',
    unavailable: 'Het opslaan kon niet worden bevestigd. Vernieuw de pagina voordat je het opnieuw probeert.',
  },
} as const

function imageUrl(value: string) {
  try {
    const origin = 'https://portrait.local'
    const parsed = new URL(value, origin)
    if (!value.startsWith('/') || value.startsWith('//') || parsed.origin !== origin ||
      parsed.pathname !== endpoint) return endpoint
    return parsed.pathname + parsed.search
  } catch {
    return endpoint
  }
}

function statusError(status: number): ErrorKey {
  if (status === 400 || status === 415 || status === 422) return 'invalid'
  if (status === 401 || status === 403) return 'auth'
  if (status === 413) return 'tooLarge'
  return 'unavailable'
}

export function AvatarEditor({ portraitUrl, enabled = true }: { portraitUrl: string; enabled?: boolean }) {
  const locale = useLocale()
  const t = locale === 'en' ? copy.en : locale === 'nl' ? copy.nl : copy.fr
  const router = useRouter()
  const heading = useId()
  const inputId = useId()
  const hint = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const request = useRef<AbortController | null>(null)
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null)
  const [version, setVersion] = useState<number | null>(null)
  const [missingImage, setMissingImage] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<ErrorKey | null>(null)
  const [saved, setSaved] = useState(false)

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview.url) }, [preview])
  useEffect(() => () => request.current?.abort(), [])
  useEffect(() => { if (saved && !busy) inputRef.current?.focus() }, [saved, busy])

  const initialUrl = imageUrl(portraitUrl)
  const currentUrl = version === null ? initialUrl : `${initialUrl}${initialUrl.includes('?') ? '&' : '?'}v=${version}`
  const file = preview?.file
  const currentPreview = preview?.url
  const src = currentPreview ?? currentUrl
  const chooseLabel = file || missingImage !== currentUrl ? t.replace : t.choose

  function select(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!selected || !enabled || request.current) return
    setSaved(false)
    setError(null)
    setPreview(null)
    if (!formats.includes(selected.type)) {
      setError('unsupported')
      return
    }
    if (!selected.size) {
      setError('invalid')
      return
    }
    if (selected.size > maxBytes) {
      setError('tooLarge')
      return
    }
    setPreview({ file: selected, url: URL.createObjectURL(selected) })
  }

  async function save() {
    if (!enabled || !file || request.current) return
    const controller = new AbortController()
    request.current = controller
    setBusy(true)
    setError(null)
    setSaved(false)

    const body = new FormData()
    body.append('portrait', file)
    try {
      const response = await fetch(endpoint, { method: 'POST', credentials: 'same-origin', redirect: 'error', body, signal: controller.signal })
      if (!response.ok) {
        setError(statusError(response.status))
        return
      }
      const result: unknown = await response.json()
      if (result === null || typeof result !== 'object' || ('ok' in result && result.ok === false)) {
        setError('unavailable')
        return
      }
      setVersion(Date.now())
      setPreview(null)
      setSaved(true)
      notifyProfilePortraitChanged()
      router.refresh()
    } catch {
      if (!controller.signal.aborted) setError('unavailable')
    } finally {
      if (request.current === controller) request.current = null
      if (!controller.signal.aborted) setBusy(false)
    }
  }

  function cancel() {
    setPreview(null)
    setError(null)
    inputRef.current?.focus()
  }

  return (
    <section className={styles.card} aria-labelledby={heading} data-avatar-editor>
      <div className={styles.portrait}>
        {src !== missingImage ? (
          // Only the owner's authenticated same-origin route or a local object URL (no image proxy).
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={src}
            src={src}
            alt={currentPreview ? t.selected : t.current}
            width={96}
            height={96}
            onError={() => {
              if (currentPreview) {
                setPreview(null)
                setError('invalid')
              } else {
                setMissingImage(src)
              }
            }}
          />
        ) : <span role="img" aria-label={t.missing}><UserRound size={32} aria-hidden="true" /></span>}
      </div>
      <div className={styles.content}>
        <h2 id={heading}>{t.title}</h2>
        <p id={hint}>{enabled ? t.types : t.disabled}</p>
        {enabled && (
          <>
            <div className={styles.controls}>
              <label className={styles.choose} htmlFor={inputId}>
                <input ref={inputRef} id={inputId} type="file" accept={formats.join(',')} onChange={select} disabled={busy} aria-label={chooseLabel} aria-describedby={hint} />
                <ImagePlus size={17} aria-hidden="true" />
                <span>{chooseLabel}</span>
              </label>
              {file && (
                <>
                  <button className={styles.save} type="button" disabled={busy} onClick={save}>
                    {busy && <LoaderCircle size={16} aria-hidden="true" />}
                    {busy ? t.saving : t.save}
                  </button>
                  <button className={styles.cancel} type="button" disabled={busy} onClick={cancel}>{t.cancel}</button>
                </>
              )}
            </div>
            {file && <p className={styles.filename}>{file.name}</p>}
          </>
        )}
        {error && <p className={styles.error} role="alert">{t[error]}</p>}
        <p className={styles.status} role="status">{saved ? t.saved : busy ? t.saving : ''}</p>
      </div>
    </section>
  )
}
