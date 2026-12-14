'use client'

import { Monitor, Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useId, useSyncExternalStore } from 'react'
import './lisiaro-menu-theme.css'

const copy = {
  fr: { label: 'Apparence', light: 'Clair', system: 'Système', dark: 'Sombre' },
  en: { label: 'Appearance', light: 'Light', system: 'System', dark: 'Dark' },
  nl: { label: 'Weergave', light: 'Licht', system: 'Systeem', dark: 'Donker' },
} as const

const modes = [
  { id: 'light', Icon: Sun },
  { id: 'system', Icon: Monitor },
  { id: 'dark', Icon: Moon },
] as const

const subscribe = () => () => {}
const getMounted = () => true
const getServerMounted = () => false

export function LisiaroMenuTheme({ locale }: { locale: string }) {
  const t = locale === 'en' || locale === 'nl' ? copy[locale] : copy.fr
  const name = useId()
  const mounted = useSyncExternalStore(subscribe, getMounted, getServerMounted)
  const { theme, setTheme, forcedTheme } = useTheme()
  const selected = mounted ? (forcedTheme || theme || 'system') : 'system'

  return (
    <fieldset className="lz-menu-theme" disabled={!mounted || Boolean(forcedTheme)}>
      <legend>{t.label}</legend>
      <div>
        {modes.map(({ id, Icon }) => (
          <label key={id}>
            <input type="radio" name={name} value={id} checked={selected === id} onChange={() => setTheme(id)} />
            <span><Icon size={15} aria-hidden="true" />{t[id]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
