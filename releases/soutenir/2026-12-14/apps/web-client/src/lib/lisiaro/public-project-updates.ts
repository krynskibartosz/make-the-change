export type PublishedUpdate = {
  id: string
  title: string
  body: string
  observedOn: string | null
  reportedOn?: string
  nextCheckOn: string | null
  publishedAt: string
}

const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, max: number): value is string {
  return typeof value === 'string' && value.length <= max && value.trim().length > 0
}

function day(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(value)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

/** Project the public API envelope onto the public diary fields only. */
export function parsePublicProjectUpdates(value: unknown, slug: string): PublishedUpdate[] | null {
  if (!record(value) || value.projectSlug !== slug || !Array.isArray(value.updates) || value.updates.length > 20) return null
  const notes: PublishedUpdate[] = []
  for (const candidate of value.updates) {
    if (!record(candidate)) return null
    const { id, title, body, observedOn, nextCheckOn, publishedAt, noteKind, reportedOn } = candidate
    if (!text(id, 36) || !uuid.test(id) || !text(title, 120) || !text(body, 1400)
      || (observedOn !== null && !day(observedOn))
      || (nextCheckOn !== null && !day(nextCheckOn))
      || typeof publishedAt !== 'string' || !Number.isFinite(Date.parse(publishedAt))) return null
    if (noteKind === 'report') {
      if (typeof reportedOn !== 'string' || !day(reportedOn) || observedOn !== null ||
        (typeof nextCheckOn === 'string' && nextCheckOn < reportedOn)) return null
      notes.push({ id, title, body, observedOn, reportedOn, nextCheckOn, publishedAt })
    } else {
      if ((noteKind !== undefined && noteKind !== 'observation') || (reportedOn !== undefined && reportedOn !== null)) return null
      notes.push({ id, title, body, observedOn, nextCheckOn, publishedAt })
    }
  }
  return notes
}
