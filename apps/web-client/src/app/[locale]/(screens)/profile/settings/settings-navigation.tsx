import { NavigationPending } from '@/components/lisiaro/navigation-pending'
import { Bell, ChevronRight, MapPin, Settings2, Shield } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import type { ReactNode } from 'react'
import { useLocale } from 'next-intl'
import { SupportDesktopBreadcrumb, SupportDesktopNavigation } from '../../../_components/support-desktop-navigation'

export type SettingsSection = 'general' | 'addresses' | 'notifications' | 'privacy'
const routes = [
  { key: 'general', href: '/profile/settings', icon: Settings2 },
  { key: 'addresses', href: '/profile/settings/addresses', icon: MapPin },
  { key: 'notifications', href: '/profile/settings/notifications', icon: Bell },
] as const

export function SettingsNavigation({
  current, member, locale,
}: { current: SettingsSection; member: boolean; locale?: string }) {
  const currentLocale = useLocale()
  const copy = settingsLabels(locale ?? currentLocale)
  return (
    <nav className="lz-settings-nav" aria-label={copy.aria}>
      <p>{copy.title}</p>
      {routes.filter(route => member || route.key === 'general').map(({ key, href, icon: Icon }) => (
        <Link data-lz-pending-link="" key={key} href={href} aria-current={current === key ? 'page' : undefined}>
          <Icon size={17} aria-hidden />{copy[key]}<NavigationPending /></Link>
      ))}
      <Link data-lz-pending-link="" href="/privacy" aria-current={current === 'privacy' ? 'page' : undefined}><Shield size={17} aria-hidden />{copy.privacy}<NavigationPending /></Link>
    </nav>
  )
}

export function settingsLabels(locale: string) {
  return locale === 'en'
    ? { aria: 'Settings sections', title: 'Your space', general: 'Preferences', addresses: 'Addresses', notifications: 'Notifications', privacy: 'Privacy' }
    : locale === 'nl'
      ? { aria: 'Instellingsonderdelen', title: 'Persoonlijke omgeving', general: 'Voorkeuren', addresses: 'Adressen', notifications: 'Meldingen', privacy: 'Privacy' }
      : { aria: 'Rubriques des paramètres', title: 'Espace personnel', general: 'Préférences', addresses: 'Adresses', notifications: 'Notifications', privacy: 'Confidentialité' }
}

export function SettingsDesktopChrome({ current }: { current: SettingsSection }) {
  const title = settingsLabels(useLocale())[current]
  return <div data-mtc-desktop-detail-chrome data-lz-settings-desktop-chrome>
    <SupportDesktopNavigation section="profile" />
    <SupportDesktopBreadcrumb section="profile" title={title} fallbackHref="/profile/settings" settingsTrail />
  </div>
}

export function SettingsWorkspace({ current, children }: { current: Exclude<SettingsSection, 'general' | 'privacy'>; children: ReactNode }) {
  return <div className="lz-settings-workspace">
    <SettingsNavigation current={current} member />
    <div className="lz-settings-pane">{children}</div>
  </div>
}

export function SettingsRow({ href, label, icon: Icon }: {
  href: string
  label: string
  icon: typeof Settings2
}) {
  return <Link data-lz-pending-link="" className="lz-settings-row" href={href}>
    <Icon size={19} aria-hidden /><span>{label}</span><ChevronRight size={15} aria-hidden /><NavigationPending /></Link>
}
