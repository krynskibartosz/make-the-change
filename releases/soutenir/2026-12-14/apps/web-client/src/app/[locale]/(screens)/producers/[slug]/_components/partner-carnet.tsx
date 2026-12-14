import { ArrowDown, ArrowUpRight, Plus } from 'lucide-react'
import type { MissionPillar, ProofCard } from '@/app/[locale]/(site)/producers/_features/mock-producers'
import type { PublicProducer } from '../producer-detail-data'
import { primaryContext } from './proof-card-context'

const words = {
  fr: {
    overview: 'Repères de la fiche', field: 'Sur le terrain', base: 'Autre implantation',
    related: 'Sur Lisiaro', projects: (n:number) => n === 1 ? '1 projet sur Lisiaro' : `${n} projets sur Lisiaro`,
    official: 'Liens du partenaire', publicSource: 'Consulter les liens',
    mission: 'Ce qui les anime', method: 'Comment ils travaillent',
    methodLead: 'Repères communiqués sur leurs activités. Ils ne constituent pas une mesure d’impact.',
    read: 'En savoir plus', more: 'Autres repères', source: 'Source indiquée par le partenaire',
    viewProject: 'Voir le projet', live: 'Le vivant associé', gift: 'Les avantages',
    shop: 'Les produits', programs: 'Les programmes',
  },
  en: {
    overview: 'At a glance', field: 'In the field', base: 'Other location',
    related: 'On Lisiaro', projects: (n:number) => n === 1 ? '1 project on Lisiaro' : `${n} projects on Lisiaro`,
    official: 'Partner links', publicSource: 'Browse their links',
    mission: 'What drives them', method: 'How they work',
    methodLead: 'Information shared about their activities. This is not a measurement of impact.',
    read: 'Read more', more: 'Other details', source: 'Source listed by the partner',
    viewProject: 'View project', live: 'Related wildlife', gift: 'Benefits',
    shop: 'Products', programs: 'Programmes',
  },
  nl: {
    overview: 'In het kort', field: 'Op het terrein', base: 'Andere locatie',
    related: 'Op Lisiaro', projects: (n:number) => n === 1 ? '1 project op Lisiaro' : `${n} projecten op Lisiaro`,
    official: 'Links van de partner', publicSource: 'Bekijk hun links',
    mission: 'Wat hen drijft', method: 'Hoe ze werken',
    methodLead: 'Informatie over hun activiteiten. Dit is geen meting van impact.',
    read: 'Lees meer', more: 'Andere gegevens', source: 'Bron vermeld door de partner',
    viewProject: 'Bekijk het project', live: 'Bijbehorende soorten', gift: 'Voordelen',
    shop: 'Producten', programs: 'Programma’s',
  },
} as const

export const partnerWords = (locale: string) => words[locale === 'en' || locale === 'nl' ? locale : 'fr']

export function PartnerFacts({ producer, locale, officialSite }: { producer: PublicProducer; locale: string; officialSite?: string }) {
  const t = partnerWords(locale)
  const field = producer.locations?.fieldDetail || producer.locations?.field || [producer.address_city, producer.address_country_code].filter(Boolean).join(' · ')
  const country = producer.locations?.fieldDetail && producer.locations.field
  const base = producer.locations?.european
  const website = officialSite ?? producer.contact_website
  const site = website?.startsWith('https://') ? website : null
  let hostname = ''
  if (site) {
    try { hostname = new URL(site).hostname.replace(/^www\./, '') } catch { /* Missing or malformed site: no link. */ }
  }
  if (!field && !producer.projects.length && !hostname) return null
  return (
    <dl className="lz-partner-desktop lz-partner-facts" aria-label={t.overview}>
      {field && <div>
        <dt>{t.field}</dt><dd>{field}{country ? ` · ${country}` : null}</dd>
        {base && base !== producer.locations?.field && <dd className="lz-partner-base"><span>{t.base} : </span>{[base, producer.locations?.europeanDetail].filter(Boolean).join(' · ')}</dd>}
      </div>}
      {producer.projects.length > 0 && <div><dt>{t.related}</dt><dd><a href="#producer-projects">{t.projects(producer.projects.length)} <ArrowDown size={14} aria-hidden="true" /></a></dd></div>}
      {site && hostname && <div><dt>{t.official}</dt><dd><a href={site} target="_blank" rel="noopener noreferrer">{hostname} <ArrowUpRight size={14} aria-hidden="true" /></a></dd></div>}
    </dl>
  )
}

export function PartnerMission({ pillars, subtitle, locale }: { pillars: MissionPillar[]; subtitle?: string; locale: string }) {
  const t = partnerWords(locale)
  return (
    <section className="lz-partner-desktop lz-partner-mission">
      <h2>{t.mission}</h2>
      {subtitle && <p className="lz-partner-deck">{subtitle}</p>}
      <ol className="lz-partner-mission-list">
        {pillars.map((pillar, i) => {
          const intro = pillar.shortDescription || pillar.detail || pillar.summary || pillar.description
          const hasExtra = (pillar.description && pillar.description !== intro) || Boolean(pillar.keyPoints?.length || pillar.whyItMatters || pillar.sourceLabel)
          return <li key={pillar.title}>
            <span className="lz-partner-number" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
            <h3>{pillar.title}</h3>
            {intro && <p>{intro}</p>}
            {hasExtra && <details>
              <summary>{t.read}<span className="lz-partner-sr"> : {pillar.title}</span><Plus size={15} aria-hidden="true" /></summary>
              <div className="lz-partner-inline">
                {pillar.description && pillar.description !== intro && <p>{pillar.description}</p>}
                {pillar.keyPoints?.length ? <ul>{pillar.keyPoints.map(point => <li key={point}>{point}</li>)}</ul> : null}
                {pillar.whyItMatters && <p>{pillar.whyItMatters}</p>}
                {pillar.sourceLabel && <small>{pillar.sourceLabel}</small>}
              </div>
            </details>}
          </li>
        })}
      </ol>
    </section>
  )
}

export function PartnerPractices({ cards, locale, heading }: { cards: ProofCard[]; locale: string; heading?: string }) {
  const t = partnerWords(locale)
  const usable = cards.filter(c => c.value !== 'À confirmer')
  if (!usable.length) return null
  const main = usable.slice(0, 3), other = usable.slice(3)
  return (
    <section className="lz-partner-desktop lz-partner-practices">
      <h2>{heading ?? t.method}</h2>
      <p className="lz-partner-deck">{t.methodLead}</p>
      <div className="lz-partner-practice-list">
        {main.map(card => {
          const ctx = primaryContext[card.label]
          const body = ctx?.body ?? card.detail
          const notes = ctx?.notes ?? card.notes
          const caution = ctx?.caution ?? card.caution
          return <article key={card.label}>
            <h3>{card.label}</h3>
            {card.value && <p>{card.value}</p>}
            {(body || notes?.length || caution) ? <details>
              <summary>{t.read}<span className="lz-partner-sr"> : {card.label}</span><Plus size={15} aria-hidden="true" /></summary>
              <div className="lz-partner-inline">
                {body && <p>{body}</p>}
                {notes?.length ? <ul>{notes.map(note => <li key={note}>{note}</li>)}</ul> : null}
                {caution && <small>{caution}</small>}
              </div>
            </details> : null}
          </article>
        })}
      </div>
      {other.length > 0 && <details className="lz-partner-other">
        <summary>{t.more} ({other.length}) <Plus size={15} aria-hidden="true" /></summary>
        <dl>{other.map((card, i) => <div key={card.label + i}>
          <dt>{card.label}</dt>{card.value && <dd>{card.value}</dd>}
          {card.detail && <dd>{card.detail}</dd>}
          {card.caution && <dd>{card.caution}</dd>}
        </div>)}</dl>
      </details>}
    </section>
  )
}
