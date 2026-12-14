import { ArrowDown, ArrowLeft, ArrowUpRight, FileText, Mail, Settings2, Shield, UserRound } from 'lucide-react'
import { getLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import { SettingsDesktopChrome, SettingsNavigation } from '../../(screens)/profile/settings/settings-navigation'
import '../../(screens)/profile/settings/settings.css'
import { getPrivacyCopy } from './_features/privacy-copy'
import './privacy.css'

export async function generateMetadata() {
  const copy = getPrivacyCopy(await getLocale())
  return { title: copy.title, description: copy.description }
}

export default async function PrivacyPage() {
  const locale = await getLocale()
  const copy = getPrivacyCopy(locale)
  const support = process.env.MTC_LISIARO_PREVIEW === "1" && process.env.MTC_APP_SURFACE === "support"
  // The public route must stay readable without a session or live profile query.
  const member = support && isMockDataSource ? Boolean(await getMockViewerSession()) : false
  const publicHome = locale === 'nl' ? 'Naar de Lisiaro-site' : locale === 'en' ? 'Go to the Lisiaro site' : 'Retour au site Lisiaro'
  const sections = [
    { ...copy.account, icon: UserRound },
    { ...copy.browser, icon: Settings2 },
    { ...copy.requests, icon: Shield },
  ]

  return (
    <div className="lz-privacy" data-mtc-ui data-lz-settings-surface={support || undefined}>
      {support && <SettingsDesktopChrome current="privacy" />}
      <header className="lz-privacy-bar">
        <div>
          <Link href="/profile/settings" aria-label={copy.back}>
            <ArrowLeft size={18} aria-hidden="true" />
            <span>{copy.settings}</span>
          </Link>
          <span aria-hidden="true">{copy.title}</span>
          <Link className="lz-privacy-site" href="/">{publicHome}<ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </header>

      <div className="lz-settings-workspace lz-privacy-workspace">
        <SettingsNavigation current="privacy" member={member} locale={locale} />
        <article className="lz-settings-pane lz-privacy-pane" aria-labelledby="privacy-title">
          <header className="lz-privacy-intro">
            <p className="lz-privacy-kicker lz-settings-eyebrow">{copy.kicker}</p>
            <h1 id="privacy-title">{copy.title}</h1>
            <p>{copy.description}</p>
          </header>

          {support && <Link className="lz-privacy-public-link" href="/">{publicHome}<ArrowUpRight size={16} aria-hidden="true" /></Link>}
          <div className="lz-privacy-actions">
            <a href="#privacy-data">
              <FileText size={22} aria-hidden="true" />
              <span><strong>{copy.details}</strong><span>{copy.detailsDescription}</span></span>
              <ArrowDown size={17} aria-hidden="true" />
            </a>
            <Link href="/contact">
              <Mail size={22} aria-hidden="true" />
              <span><strong>{copy.contact}</strong><span>{copy.contactDescription}</span></span>
              <ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>

          <section id="privacy-data" className="lz-privacy-data" tabIndex={-1} aria-labelledby="privacy-data-title">
            <h2 id="privacy-data-title">{copy.dataTitle}</h2>
            <ul>
              {sections.map(({ title, text, icon: Icon }) => (
                <li key={title}>
                  <span className="lz-privacy-icon"><Icon size={18} aria-hidden="true" /></span>
                  <div><h3>{title}</h3><p>{text}</p></div>
                </li>
              ))}
            </ul>
            <p className="lz-privacy-document-note">{copy.documentNote}</p>
          </section>
        </article>
      </div>
    </div>
  )
}
