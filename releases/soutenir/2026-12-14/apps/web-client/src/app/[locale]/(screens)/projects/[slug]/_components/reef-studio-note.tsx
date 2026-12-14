import 'server-only'
import { connection } from 'next/server'
import { MOCK_PROJECT_CORAL_SLUG } from '@/lib/mock/mock-ids'

const labels = {
  fr: ['Exemple de nouvelle validée dans Studio', 'Publiée le', 'Observation du', 'Prochain suivi prévu le'],
  en: ['Example update approved in Studio', 'Published on', 'Observation on', 'Next check planned for'],
  nl: ['Voorbeeld van een goedgekeurde update in Studio', 'Gepubliceerd op', 'Waarneming op', 'Volgende controle gepland op'],
} as const

type Update = {
  id: string
  title: string
  body: string
  observedOn: string | null
  nextCheckOn: string | null
  publishedAt: string
}

const isText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= max

function isDay(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value
}

function isUpdate(value: unknown): value is Update {
  if (!value || typeof value !== 'object') return false
  const { id, title, body, observedOn, nextCheckOn, publishedAt } = value as Record<string, unknown>
  return isText(id, 160) && isText(title, 500) && isText(body, 20000) &&
    (observedOn === null || isDay(observedOn)) && (nextCheckOn === null || isDay(nextCheckOn)) &&
    typeof publishedAt === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,3})?Z$/.test(publishedAt) &&
    isDay(publishedAt.slice(0, 10)) && Number.isFinite(Date.parse(publishedAt))
}

function getLocalEndpoint() {
  if (process.env.NODE_ENV !== 'development' || process.env.MTC_LISIARO_PREVIEW !== '1' ||
      process.env.NEXT_PUBLIC_MTC_DATA_SOURCE !== 'mock' || process.env.MTC_APP_SURFACE !== 'support') return null
  const origin = process.env.LISIARO_PARTNER_SUPPORT_PILOT_ORIGIN
  if (!origin || !/^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}$/.test(origin)) return null
  try {
    return new URL('/api/support-preview/projects/'+MOCK_PROJECT_CORAL_SLUG, origin)
  } catch {
    return null
  }
}

export async function ReefStudioNote({ language }: { language: keyof typeof labels }) {
  const endpoint = getLocalEndpoint()
  if (!endpoint) return null
  await connection()

  let updates: Update[]
  try {
    const response = await fetch(endpoint, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(1500) })
    if (!response.ok) return null
    const payload: unknown = await response.json()
    if (!payload || typeof payload !== 'object' || !('projectSlug' in payload) || payload.projectSlug !== MOCK_PROJECT_CORAL_SLUG ||
        !('updates' in payload) ||
        !Array.isArray(payload.updates) || payload.updates.length > 100 || !payload.updates.every(isUpdate)) return null
    updates = payload.updates
  } catch {
    return null
  }
  if (updates.length === 0) return null

  const [label, publication, observation, followUp] = labels[language]
  const formatter = new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' })
  return updates.map((update) => (
    <article key={update.id} className="reef-field-note" data-studio-published-update={update.id}>
      <div>
        <p className="reef-field-kicker">{label}</p>
        <h2>{update.title}</h2>
        <p className="whitespace-pre-wrap">{update.body}</p>
      </div>
      <dl>
        <div><dt>{publication}</dt><dd><time dateTime={update.publishedAt}>{formatter.format(new Date(update.publishedAt))}</time></dd></div>
        {update.observedOn && <div><dt>{observation}</dt><dd><time dateTime={update.observedOn}>{formatter.format(new Date(update.observedOn))}</time></dd></div>}
        {update.nextCheckOn && <div><dt>{followUp}</dt><dd><time dateTime={update.nextCheckOn}>{formatter.format(new Date(update.nextCheckOn))}</time></dd></div>}
      </dl>
    </article>
  ))
}
