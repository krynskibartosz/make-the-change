'use client'

import { useLocale } from 'next-intl'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'

const modes = ['system', 'light', 'dark'] as const
const labels = {
  fr: { title: 'Apparence', help: 'Par défaut, l’app suit le réglage de ton appareil.', system: 'Système', light: 'Clair', dark: 'Sombre' },
  en: { title: 'Appearance', help: 'By default, the app follows your device setting.', system: 'System', light: 'Light', dark: 'Dark' },
  nl: { title: 'Weergave', help: 'De app volgt standaard de instelling van je apparaat.', system: 'Systeem', light: 'Licht', dark: 'Donker' },
} as const

export function AppearancePreference() {
  const { theme, setTheme } = useTheme()
  const locale = useLocale()
  const t = locale === 'en' ? labels.en : locale === 'nl' ? labels.nl : labels.fr
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const value = mounted && modes.some(mode => mode === theme) ? theme : 'system'

  return (
    <fieldset data-mtc-settings-theme className="mx-4 mt-6 rounded-xl border border-white/10 bg-white/5 px-4 pb-4">
      <legend className="px-2 text-sm font-bold text-white">{t.title}</legend>
      <p className="mt-1 text-xs leading-relaxed text-white/60">{t.help}</p>
      <div data-mtc-settings-theme-grid className="mt-3 grid grid-cols-3 gap-1.5">
        {modes.map(mode => (
          <label key={mode} className="relative min-w-0 cursor-pointer">
            <input
              type="radio"
              name="color-scheme"
              value={mode}
              checked={value === mode}
              disabled={!mounted}
              onChange={() => setTheme(mode)}
              className="peer sr-only"
            />
            <span className="grid min-h-11 place-items-center rounded-lg border border-white/10 px-2 text-center text-xs font-bold text-white peer-checked:border-lime-400/40 peer-checked:bg-lime-400/15 peer-checked:text-lime-300 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-lime-400">
              <span className="mtc-theme-preview" data-mode={mode} aria-hidden="true">
                <i /><i /><i />
              </span>
              {t[mode]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
