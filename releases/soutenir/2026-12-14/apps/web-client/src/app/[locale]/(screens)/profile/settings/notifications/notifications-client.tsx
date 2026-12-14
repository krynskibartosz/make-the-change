'use client'

import { SettingsWorkspace, settingsLabels } from '../settings-navigation'

import { useRef, useState } from 'react'
import { useLocale } from 'next-intl'
import { ArrowLeft } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { NotificationToggleRow } from '@/components/ui/notification-toggle-row'
import { saveNotificationPreference } from './actions'
import type { NotificationKey, NotificationPreferences } from './preference-keys'

const groups = [
  { title: 'Canaux de diffusion', rows: [
    ['push', 'Notifications Push', 'Alertes sur ton téléphone.'],
    ['monthly_report', 'Rapport mensuel d’impact', 'Un résumé par e-mail.'],
    ['email', 'E-mails importants', 'Mises à jour de la plateforme.'],
  ] },
  { title: 'Centres d’intérêt', rows: [
    ['project_updates', 'Nouvelles des projets', 'Photos et avancées des projets que tu soutiens.'],
    ['product_updates', 'Avantages partenaires', 'Nouveaux avantages et réassorts.'],
    ['academy', 'BioDex', 'Espèces et découvertes liées aux projets.'],
  ] },
] as const

export function NotificationsClient({ initial, supportDesktop }: { initial: NotificationPreferences; supportDesktop: boolean }) {
  const locale = useLocale()
  const labels = settingsLabels(locale)
  const label = labels.notifications
  const heading = locale === 'en' ? 'Notification preferences' : locale === 'nl' ? 'Meldingsvoorkeuren' : 'Préférences de notification'
  const backLabel = locale === 'en' ? 'Back to settings' : locale === 'nl' ? 'Terug naar instellingen' : 'Retour aux paramètres' 
  const [settings, setSettings] = useState(initial)
  const [pending, setPending] = useState<NotificationKey | null>(null)
  const [feedback, setFeedback] = useState({ error: false, text: '' })
  const saving = useRef(false)

  async function handleToggle(key: NotificationKey, checked: boolean) {
    if (saving.current) return
    saving.current = true
    const previous = settings[key]
    setPending(key)
    setFeedback({ error: false, text: 'Enregistrement en cours…' })
    setSettings((state) => ({ ...state, [key]: checked }))
    try {
      if (!(await saveNotificationPreference(key, checked)).ok) throw new Error('Save failed')
      setFeedback({ error: false, text: 'Préférence enregistrée.' })
    } catch {
      setSettings((state) => ({ ...state, [key]: previous }))
      setFeedback({ error: true, text: 'Modification non enregistrée. Réessaie.' })
    } finally {
      saving.current = false
      setPending(null)
    }
  }

  return (
    <Screen desktopSection={supportDesktop ? "profile" : undefined}
      desktopBreadcrumb={supportDesktop ? { title: label, fallbackHref: "/profile/settings", settingsTrail: true } : undefined}
      headerClassName={supportDesktop ? "lz-settings-notification-mobile-header" : undefined}
      className={supportDesktop ? "lz-settings-notification-screen" : undefined} header={<div className="flex w-full items-center justify-between">
      <Link href="/profile/settings" className="grid min-h-11 min-w-11 place-items-center rounded-full bg-muted" aria-label={backLabel}>
        <ArrowLeft size={20} aria-hidden="true" />
      </Link>
      <span className="text-sm font-semibold">{label}</span><span className="w-11" />
    </div>}>
      <SettingsWorkspace current="notifications"><div data-lisiaro-notification-preferences className="mx-auto max-w-3xl px-5 pb-12 pt-8 text-foreground sm:px-8 sm:pt-12">
        <header className="mb-6">
          {supportDesktop && <p className="lz-settings-eyebrow lz-settings-notification-eyebrow">{labels.title}</p>}
          <h1 className="mb-2 text-3xl font-bold tracking-tight sm:text-4xl">{heading}</h1>
          <p className="text-sm leading-relaxed text-muted-foreground">Choisis les nouvelles que tu veux recevoir et par quel canal.</p>
        </header>
        <div className="min-h-7 text-sm">
          {feedback.error ? <p role="alert" className="text-destructive">{feedback.text}</p> :
            <p role="status" className="text-muted-foreground">{feedback.text}</p>}
        </div>
        {groups.map(({ title, rows }) => <fieldset key={title} className="mb-6 min-w-0">
          <legend className="mb-2 px-1 text-sm font-bold">{title}</legend>
          <div className="divide-y divide-border rounded-2xl border border-border bg-card">
            {rows.map(([key, label, description]) => <NotificationToggleRow key={key}
              label={label} description={description} checked={settings[key]}
              busy={pending !== null} onCheckedChange={(checked) => void handleToggle(key, checked)} />)}
          </div>
        </fieldset>)}
      </div></SettingsWorkspace>
    </Screen>
  )
}
