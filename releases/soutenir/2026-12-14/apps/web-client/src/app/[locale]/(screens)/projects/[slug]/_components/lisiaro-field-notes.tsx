import { connection } from 'next/server'
import { hostedLisiaroEnabled, publishedLisiaroUpdates } from '@/lib/lisiaro/lisiaro-data'
import './field-notes-empty.css'

const labels = {
  fr: ['Nouvelles du terrain', 'Publiée le', 'Observation du', 'Prochain suivi', 'Report décidé le'],
  en: ['Field updates', 'Published on', 'Observed on', 'Next visit', 'Postponement confirmed on'],
  nl: ['Nieuws uit het veld', 'Gepubliceerd op', 'Waargenomen op', 'Volgende controle', 'Uitstel besloten op'],
} as const

const fieldStates = {
  fr: ['Aucune nouvelle publiée pour ce projet.', 'Les nouvelles du projet sont temporairement indisponibles.'],
  en: ['No field updates have been published for this project.', 'Updates are temporarily unavailable.'],
  nl: ['Er is nog geen nieuws gepubliceerd over dit project.', 'De updates zijn tijdelijk niet beschikbaar.'],
} as const

export async function LisiaroFieldNotes({ slug, language, showEmpty = false }: {
  slug: string
  language: keyof typeof labels
  showEmpty?: boolean
}) {
  const available = hostedLisiaroEnabled()
  if (available) await connection()
  const updates = available ? await publishedLisiaroUpdates(slug) : []
  const [label, publication, observation, followUp, reportDate] = labels[language]
  if (!updates?.length) {
    if (!showEmpty) return null
    if (updates === null) {
      return (
        <section className="space-y-2 border-y border-border py-5" aria-label={label} data-mtc-diary-state="unavailable">
          <h2 className="text-xl font-semibold">{label}</h2>
          <p className="text-sm text-muted-foreground">{fieldStates[language][1]}</p>
        </section>
      )
    }
    return (
      <section className="border-y border-border py-5" aria-label={label} data-mtc-diary-state="empty" data-field-empty-carnet>
        <div className="lz-empty-carnet__copy">
          <h2 className="text-xl font-semibold">{label}</h2>
          <p className="text-sm text-muted-foreground">{fieldStates[language][0]}</p>
        </div>
        <img
          className="lz-empty-carnet__art"
          src="/images/lisiaro/field-notes-empty.svg"
          alt=""
          aria-hidden="true"
          width={154}
          height={112}
          loading="lazy"
          decoding="async"
        />
      </section>
    )
  }
  const formatter = new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' })
  return (
    <section className="space-y-4" aria-label={label}>
      <h2 className="text-xl font-semibold">{label}</h2>
      {updates.map(update=> (
        <article className="reef-field-note" key={update.id} data-studio-published-update={update.id}>
          <div>
            <h3 className="font-semibold">{update.title}</h3>
            <p className="whitespace-pre-wrap">{update.body}</p>
          </div>
          <dl>
            <div><dt>{publication}</dt><dd><time dateTime={update.publishedAt}>{formatter.format(new Date(update.publishedAt))}</time></dd></div>
            {update.observedOn && <div><dt>{observation}</dt><dd><time dateTime={update.observedOn}>{formatter.format(new Date(update.observedOn))}</time></dd></div>}
            {update.reportedOn && <div><dt>{reportDate}</dt><dd><time dateTime={update.reportedOn}>{formatter.format(new Date(update.reportedOn))}</time></dd></div>}
            {update.nextCheckOn && <div><dt>{followUp}</dt><dd><time dateTime={update.nextCheckOn}>{formatter.format(new Date(update.nextCheckOn))}</time></dd></div>}
          </dl>
        </article>
      ))}
    </section>
  )
}
