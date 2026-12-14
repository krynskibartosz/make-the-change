import { ArrowDown, ArrowUpRight, MapPin } from 'lucide-react'

const localized = {
  fr: {
    title: 'Sur le récif de Cilik', label: 'Repère de terrain', place: 'Île de Cilik', archive: 'Archipel de Karimunjawa', country: 'Indonésie',
    body: 'À Cilik, une initiative de restauration menée avec Trilogy a été documentée en 2024. L’équipe décrit un travail qui se poursuit après la mise en place des fragments : il faut revenir observer leur évolution.',
    limit: 'Cette fiche ne publie pas de résultat mesuré pour ce site.',
    caption: 'Repère géographique, pas un relevé du récif.', source: 'Lire la publication sur Cilik', method: 'Voir le projet sur Lisiaro',
  },
  en: {
    title: 'On Cilik’s reef', label: 'Field note', place: 'Cilik Island', archive: 'Karimunjawa archipelago', country: 'Indonesia',
    body: 'A restoration initiative with Trilogy on Cilik was documented in 2024. The team describes work that continues after fragments are planted: they return to observe how the fragments develop.',
    limit: 'This profile does not publish measured outcomes for this site.',
    caption: 'Location guide, not a reef survey.', source: 'Read the Cilik project announcement', method: 'See the Lisiaro project',
  },
  nl: {
    title: 'Op het rif van Cilik', label: 'Op het terrein', place: 'Eiland Cilik', archive: 'Karimunjawa-archipel', country: 'Indonesië',
    body: 'In 2024 werd een rifherstelinitiatief met Trilogy op Cilik beschreven. Volgens het team gaat het werk na het plaatsen van fragmenten verder: ze keren terug om hun ontwikkeling te volgen.',
    limit: 'Deze fiche bevat geen gemeten resultaten voor deze locatie.',
    caption: 'Plaatsaanduiding, geen meting van het rif.', source: 'Lees de publicatie over Cilik', method: 'Bekijk het project op Lisiaro',
  },
} as const

export function TrilogyFieldNote({ locale, hasProject }: { locale: string; hasProject: boolean }) {
  const t = localized[locale === 'en' || locale === 'nl' ? locale : 'fr']
  return (
    <section className="lz-partner-desktop lz-partner-field-note">
      <span className="lz-partner-number">{t.label}</span>
      <h2>{t.title}</h2>
      <div className="lz-partner-field-layout">
        <div>
          <p>{t.body}</p>
          <p className="lz-partner-field-limit">{t.limit}</p>
          <a href="https://vapeboss.co.id/en/blogs/news/ultah-ke-10-vapeboss-menanam-1000-terumbu-karang" target="_blank" rel="noopener noreferrer">{t.source}<ArrowUpRight size={14} aria-hidden="true" /></a>
          {hasProject && <a href="#producer-projects">{t.method}<ArrowDown size={14} aria-hidden="true" /></a>}
        </div>
        <figure>
          <div className="lz-partner-location-plate">
            <MapPin size={22} aria-hidden="true" />
            <ol>
              <li>{t.country}</li>
              <li>{t.archive}</li>
              <li>{t.place}</li>
            </ol>
          </div>
          <figcaption>{t.caption}</figcaption>
        </figure>
      </div>
    </section>
  )
}
