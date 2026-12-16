'use client'

import { useId, useRef, useState } from 'react'

type Location = { city: string; address?: string; verified?: true }
const translations = {
  fr: {
    copy: 'Copier l’adresse', demo: 'Adresse d’exemple, lieu de rendez-vous non confirmé.',
    copied: 'Adresse copiée.', fallback: 'Copie manuelle : sélectionne et copie cette adresse.',
    open: 'Ouvrir dans une carte', apple: 'Plans', google: 'Google Maps',
  },
  en: {
    copy: 'Copy address', demo: 'Example address. Meeting point not confirmed.',
    copied: 'Address copied.', fallback: 'Select and copy this address manually.',
    open: 'Open in maps', apple: 'Apple Maps', google: 'Google Maps',
  },
  nl: {
    copy: 'Adres kopiëren', demo: 'Voorbeeldadres. De ontmoetingsplaats is niet bevestigd.',
    copied: 'Adres gekopieerd.', fallback: 'Selecteer en kopieer dit adres handmatig.',
    open: 'Openen in kaarten', apple: 'Kaarten', google: 'Google Maps',
  },
}
const action = 'inline-flex min-h-11 items-center rounded-md px-2 font-semibold underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2'

export function ExperienceLocation({ location, locale }: { location: Location; locale: string }) {
  const t = locale === 'en' || locale === 'nl' ? translations[locale] : translations.fr
  const address = location.address?.trim()
  const verified = !!address && location.verified === true
  const [copy, setCopy] = useState<'idle' | 'copied' | 'fallback'>('idle')
  const [maps, setMaps] = useState(false)
  const mapId = useId()
  const openButton = useRef<HTMLButtonElement>(null)

  async function copyAddress() {
    if (!address) return
    try {
      await navigator.clipboard.writeText(address)
      setCopy('copied')
    } catch {
      setCopy('fallback')
    }
  }

  return (
    <div className="min-w-0 text-sm leading-relaxed [overflow-wrap:anywhere]">
      <p>{address || location.city}</p>
      {address && (
        <>
          {!verified && <p className="text-xs">{t.demo}</p>}
          <div className="flex flex-wrap items-center gap-x-1">
            {verified && (
              <button ref={openButton} type="button" className={action} aria-expanded={maps} aria-controls={mapId}
                onClick={() => setMaps(!maps)}>
                {t.open}
              </button>
            )}
            <button type="button" className={action} onClick={copyAddress}>{t.copy}</button>
          </div>
          {verified && (
            <div id={mapId} hidden={!maps} onKeyDown={(event) => {
              if (event.key === 'Escape') {
                event.stopPropagation()
                setMaps(false)
                openButton.current?.focus()
              }
            }}>
              {maps && (
                <div className="flex flex-wrap items-center gap-x-1">
                  <a className={action} href={`https://maps.apple.com/?q=${encodeURIComponent(address)}`}
                    target="_blank" rel="noopener noreferrer">{t.apple}</a>
                  <a className={action} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
                    target="_blank" rel="noopener noreferrer">{t.google}</a>
                </div>
              )}
            </div>
          )}
          <span role="status" className="block text-xs">
            {copy === 'copied' ? t.copied : copy === 'fallback' ? t.fallback : ''}
          </span>
          {copy === 'fallback' && (
            <textarea className="w-full max-w-full rounded-md border border-current bg-transparent p-2 text-sm"
              aria-label={t.fallback} value={address} readOnly rows={2}
              ref={(input) => { if (input) { input.focus(); input.select() } }} />
          )}
        </>
      )}
    </div>
  )
}
