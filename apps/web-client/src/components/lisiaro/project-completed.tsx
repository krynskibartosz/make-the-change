import { getLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'

const labels = {
  fr: ['Projet terminé', 'Les soutiens sont clôturés, mais le carnet et le bilan restent consultables.', 'Retour au projet'],
  en: ['Project completed', 'Support is closed, but the field journal and final report remain available.', 'Back to the project'],
  nl: ['Project afgerond', 'Steunen is niet meer mogelijk. Het veldjournaal en het eindverslag blijven beschikbaar.', 'Terug naar het project'],
} as const

export async function ProjectCompleted({ date, slug, showLink = false }: { date: string; slug: string; showLink?: boolean }) {
  const value = await getLocale()
  const locale = value === 'en' || value === 'nl' ? value : 'fr'
  const [title, body, back] = labels[locale]
  return (
    <section className="mx-auto my-6 w-full max-w-3xl space-y-3 rounded-xl border border-border bg-card p-5 text-card-foreground" aria-label={title} data-lisiaro-project-completed>
      <h2 className="text-xl font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground"><time dateTime={date}>{new Intl.DateTimeFormat(locale,{dateStyle:'long',timeZone:'UTC'}).format(new Date(date))}</time></p>
      <p>{body}</p>
      {showLink && <Link className="inline-flex min-h-11 items-center gap-2 underline underline-offset-4" href={`/projects/${slug}`}>{back} <span aria-hidden>→</span></Link>}
    </section>
  )
}
