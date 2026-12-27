'use client'

import { useState } from 'react'
import { ArrowRight, BookOpen, ChevronDown, FlaskConical } from 'lucide-react'
import { Link } from '@/i18n/navigation'
import { HistorySupportLink, useRestoreSupportFilter } from './history-support-link'
import { HistoryThumbnail } from './history-thumbnail'
import { EmptyArt } from '@/components/lisiaro/empty-art'
import { SupportDesktopBreadcrumb, SupportDesktopNavigation } from '@/app/[locale]/_components/support-desktop-navigation'

export type HistoryEntry = {
  id: string
  kind: 'support' | 'contribution' | 'order'
  title: string | null
  date: string
  euros: number
  points: number
  simulated: boolean
  thumbnail?: string | null
}

type HistoryState = 'guest' | 'trial' | 'verified'
type Filter = 'all' | HistoryEntry['kind']

const COPY = {
  fr: {
    title:'Historique', recent:'Activité récente', categories:'Filtrer l’activité', kinds:['Tout','Soutiens','Contributions','Commandes'],
    entryKinds:['Soutien','Contribution','Commande'], profile:'Espace personnel',
    guestLead:'Retrouve tes soutiens, tes contributions et tes commandes au même endroit.',
    trialLead:'Consulte les exemples et les simulations de ce profil fictif.',
    verifiedLead:'La connexion à ton compte est active.',
    explore:'Ouvrir mon historique d’essai', noCredentials:'Aucun e-mail ni mot de passe n’est nécessaire.',
    guestTitle:'Découvrir l’historique', guestText:'Ouvre un profil fictif pour voir à quoi ressemble l’historique. Une simulation en tant qu’invité n’y est pas ajoutée.',
    trialTag:'Profil fictif', trialTitle:'Ce que tu vois ici',
    trialText:'Les exemples sont fournis avec le profil. Les opérations simulées ne sont ni des paiements ni des commandes réelles.',
    verifiedTitle:'Historique réel indisponible', verifiedText:'Cette version ne propose pas encore l’historique des soutiens ou des achats réels. Aucun exemple n’est affiché sur ton compte.',
    back:'Retour à mon carnet', progress:'Retrouver mes simulations dans Mon suivi',
    example:'Exemple d’essai', simulation:'Simulé', simulationDetail:'Cette opération est simulée. Aucun paiement, envoi ni réservation réelle.',
    exampleDetail:'Cette ligne illustre le fonctionnement de l’historique ; elle n’est pas une opération réelle.',
    empty:'Aucune activité à afficher', emptyAction:'Découvrir les projets', emptyText:'Les opérations disponibles pour ce profil apparaîtront ici.',
    emptyFilter:'Aucun résultat dans cette catégorie.', clear:'Voir toute l’activité',
    unavailable:'L’historique est momentanément incomplet.', fallback:'Opération sans libellé',
    count:(n:number)=>`${n} opération${n<2?'':'s'}`, credits:'Crédits Impact', noAmount:'—',
  },
  en: {
    title:'Activity history', recent:'Recent activity', categories:'Filter activity', kinds:['All','Support','Contributions','Orders'],
    entryKinds:['Support','Contribution','Order'], profile:'Personal space',
    guestLead:'Find your support, contributions and orders in one place.',
    trialLead:'See the example entries and simulations for this demo profile.',
    verifiedLead:'You are signed in to your account.',
    explore:'Open my trial history', noCredentials:'No email or password required.',
    guestTitle:'Explore the history', guestText:'Open a demo profile to see how History works. Guest simulations are not added to it.',
    trialTag:'Demo profile', trialTitle:'What you see here',
    trialText:'Examples are included with the profile. Simulated entries are not real payments or orders.',
    verifiedTitle:'Real history unavailable', verifiedText:'This version does not yet include your real support or purchase history. No sample entries are shown on your account.',
    back:'Back to my journal', progress:'Find my simulations in My activity',
    example:'Trial example', simulation:'Simulated', simulationDetail:'This entry was simulated. There is no real payment, delivery or booking.',
    exampleDetail:'This sample shows how the history works. It is not a real transaction.',
    empty:'No activity to show', emptyAction:'Explore projects', emptyText:'Available activity for this profile will appear here.',
    emptyFilter:'Nothing matches this category.', clear:'Show all activity',
    unavailable:'History is temporarily incomplete.', fallback:'Untitled activity',
    count:(n:number)=>`${n} entr${n===1?'y':'ies'}`, credits:'Impact Credits', noAmount:'—',
  },
  nl: {
    title:'Activiteitsoverzicht', recent:'Recente activiteit', categories:'Activiteit filteren', kinds:['Alles','Steun','Bijdragen','Bestellingen'],
    entryKinds:['Steun','Bijdrage','Bestelling'], profile:'Persoonlijke ruimte',
    guestLead:'Vind je steun, bijdragen en bestellingen op één plek.',
    trialLead:'Bekijk de voorbeelden en simulaties van dit demoprofiel.',
    verifiedLead:'Je bent ingelogd op je account.',
    explore:'Mijn proefgeschiedenis openen', noCredentials:'Geen e-mailadres of wachtwoord nodig.',
    guestTitle:'Ontdek je activiteitsoverzicht', guestText:'Open een demoprofiel en ontdek hoe het overzicht werkt. Gastensimulaties worden niet toegevoegd.',
    trialTag:'Demoprofiel', trialTitle:'Wat je hier ziet',
    trialText:'De voorbeelden horen bij het profiel. Simulaties zijn geen echte betalingen of bestellingen.',
    verifiedTitle:'Echte geschiedenis niet beschikbaar', verifiedText:'Deze versie bevat nog geen echte steun- of aankoopgeschiedenis. Op je account worden geen voorbeelden getoond.',
    back:'Naar mijn dagboek', progress:'Vind mijn simulaties in Mijn activiteit',
    example:'Proefvoorbeeld', simulation:'Gesimuleerd', simulationDetail:'Dit is een simulatie. Geen echte betaling, levering of reservering.',
    exampleDetail:'Dit voorbeeld toont hoe het overzicht werkt. Het is geen echte transactie.',
    empty:'Geen activiteit om weer te geven', emptyAction:'Ontdek de projecten', emptyText:'Beschikbare activiteit voor dit profiel verschijnt hier.',
    emptyFilter:'Geen resultaten in deze categorie.', clear:'Alle activiteit bekijken',
    unavailable:'Activiteitsoverzicht tijdelijk onvolledig.', fallback:'Activiteit zonder titel',
    count:(n:number)=>`${n} verrichting${n===1?'':'en'}`, credits:'Impactcredits', noAmount:'—',
  },
}

const FILTERS = ['all','support','contribution','order'] as const
const KINDS = ['support','contribution','order'] as const

export function HistoryDesktop({
  state, locale, entries=[], historyAvailable=false, activityUnavailable=false, offerVerified=false,
}: {state:HistoryState;locale:string;entries?:HistoryEntry[];historyAvailable?:boolean;activityUnavailable?:boolean;offerVerified?:boolean}) {
  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const t = COPY[language]
  const [filter, setFilter] = useState<Filter>('all')
  useRestoreSupportFilter('desktop', setFilter)
  const [expanded, setExpanded] = useState<string|null>(null)
  const sorted = [...entries].sort((a,b) => Date.parse(b.date) - Date.parse(a.date))
  const visible = filter === 'all' ? sorted : sorted.filter(entry => entry.kind === filter)
  const amounts = new Intl.NumberFormat(language, {style:'currency',currency:'EUR'})
  const units = new Intl.NumberFormat(language)
  const dates = new Intl.DateTimeFormat(language,{dateStyle:'long',timeZone:'Europe/Brussels'})
  const reset = () => { setExpanded(null); setFilter('all'); requestAnimationFrame(() => document.getElementById('lz-history-all')?.focus()) }
  const guest = state === 'guest'
  const Icon = guest ? BookOpen : FlaskConical
  return <div data-lz-history-desktop>
    <div className="lz-h-chrome">
      <SupportDesktopNavigation section="profile" />
      <SupportDesktopBreadcrumb section="profile" title={t.title} fallbackHref="/profile" />
    </div>
    <main className="lz-h-main">
      <div className="lz-h-hero">
        <div><p className="lz-h-eyebrow">{t.profile}</p><h1>{t.title}</h1>
          <p>{guest ? t.guestLead : state === 'trial' ? t.trialLead : t.verifiedLead}</p></div>
        {state === 'trial' && <span className="lz-h-tag"><FlaskConical size={15} aria-hidden="true"/>{t.trialTag}</span>}
      </div>
      {state !== 'trial' ? <section className="lz-h-gate" aria-labelledby="lz-history-access">
        <Icon size={28} aria-hidden="true" />
        <h2 id="lz-history-access">{guest?t.guestTitle:t.verifiedTitle}</h2>
        <p>{guest?t.guestText:t.verifiedText}</p>
        <Link prefetch={false} className="lz-h-primary" href={guest ? '/login?trial=1&returnTo=%2Fprofile%2Fcontributions' : '/profile'}>
          {guest?t.explore:t.back}<ArrowRight size={17} aria-hidden="true"/>
        </Link>
        {guest && <p className="lz-h-small">{t.noCredentials}</p>}
        {guest && offerVerified && <Link prefetch={false} href="/login?account=verified" className="lz-h-secondary">{language==='fr'?'Connexion à un compte vérifié':language==='nl'?'Inloggen met een geverifieerd account':'Sign in to a verified account'}</Link>}
      </section> : <div className="lz-h-layout">
        <section className="lz-h-ledger" aria-labelledby="lz-history-recent">
          <h2 id="lz-history-recent">{t.recent}</h2>
          {sorted.length > 0 && <div className="lz-h-filter" role="group" aria-label={t.categories}>
            {FILTERS.map((value,i) => <button key={value} id={value==='all'?'lz-history-all':undefined} type="button" aria-pressed={filter===value} onClick={() => {setFilter(value);setExpanded(null)}}>{t.kinds[i]} <span>{value==='all'?sorted.length:sorted.filter(entry=>entry.kind===value).length}</span></button>)}
          </div>}
          <p className="lz-h-count" role="status" aria-atomic="true">{t.count(visible.length)}</p>
          {activityUnavailable && <p className="lz-h-empty" role="status">{t.unavailable}</p>}
          {visible.length > 0 ? <ul className="lz-h-list">
            {visible.map(entry => {
              const key = entry.kind + '-' + entry.id
              const isOpen = expanded === key
              const amount = entry.euros > 0 ? amounts.format(entry.euros) : entry.points > 0 ? `${units.format(entry.points)} ${t.credits}` : t.noAmount
              const date = Number.isFinite(Date.parse(entry.date)) ? dates.format(new Date(entry.date)) : null
              const row = <>
                  <HistoryThumbnail kind={entry.kind} src={entry.thumbnail} />
                  <span className="lz-h-entry-text">
                    <strong>{entry.title || t.fallback}</strong>
                    <span className="lz-h-meta">{t.entryKinds[KINDS.indexOf(entry.kind)]}{date&&<> <span aria-hidden="true">·</span> <time dateTime={entry.date}>{date}</time></>}</span>
                  </span>
                  <span className="lz-h-entry-value"><strong>{amount}</strong><span className="lz-h-status" data-simulated={entry.simulated || undefined}>{entry.simulated?t.simulation:t.example}</span></span>
              </>
              return <li key={key} className="lz-h-entry">
                {entry.kind === 'support' ? <HistorySupportLink supportId={entry.id} surface="desktop" filter={filter} className="lz-h-row no-underline">
                  {row}<ArrowRight size={16} aria-hidden="true" className="lz-h-expand" />
                </HistorySupportLink> : <>
                  <button type="button" className="lz-h-row" aria-expanded={isOpen} aria-controls={`lz-history-${key}`} onClick={()=>setExpanded(isOpen?null:key)}>
                    {row}<ChevronDown size={16} aria-hidden="true" className="lz-h-expand" />
                  </button>
                  <div id={`lz-history-${key}`} hidden={!isOpen} className="lz-h-entry-detail">{entry.simulated?t.simulationDetail:t.exampleDetail}</div>
                </>}
              </li>
            })}
          </ul> : !activityUnavailable && <div className={filter==='all' ? 'lz-h-empty text-center' : 'lz-h-empty'}>
            {filter==='all' && <EmptyArt kind="historique" />}
            <p><strong>{filter==='all'?t.empty:t.emptyFilter}</strong></p>
            {filter==='all' ? <><p>{t.emptyText}</p><Link className="lz-h-secondary" href="/projects">{t.emptyAction}</Link></> : <button type="button" className="lz-h-secondary" onClick={reset}>{t.clear}</button>}
          </div>}
        </section>
        <aside className="lz-h-aside"><FlaskConical size={25} aria-hidden="true"/><h2>{t.trialTitle}</h2><p>{t.trialText}</p>
          {historyAvailable && <a className="lz-h-secondary" href="/fr/mon-suivi-demo">{t.progress}</a>}
        </aside>
      </div>}
    </main>
  </div>
}
