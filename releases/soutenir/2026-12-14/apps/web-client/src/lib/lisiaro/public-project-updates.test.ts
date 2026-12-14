import { describe, expect, it } from 'vitest'
import { parsePublicProjectUpdates } from './public-project-updates'
const slug = 'oliviers-sardaigne'
const published = {
  id: '00c79e4a-392b-4cad-9600-f2d7ee1774c5',
  title: 'Une visite au verger',
  body: 'Le relevé des oliviers a commencé.',
  observedOn: '2026-12-10',
  nextCheckOn: '2026-12-14',
  publishedAt: '2026-12-12T10:00:00Z',
}

describe('the public field diary', () => {
  it('only carries explicit public fields even if additional data reaches the adapter', () => {
    expect(parsePublicProjectUpdates({
      projectSlug: slug,
      updates: [{ ...published, internalNote: 'privée', preciseCoordinates: [40, 8], draftBody: 'brouillon' }],
    }, slug)).toEqual([published])
  })
  it('distinguishes no update from data not usable', () => {
    expect(parsePublicProjectUpdates({ projectSlug: slug, updates: [] }, slug)).toEqual([])
    expect(parsePublicProjectUpdates(null, slug)).toBeNull()
  })
  it('rejects notes returned for a different project', () => {
    expect(parsePublicProjectUpdates({ projectSlug: 'autre-projet', updates: [published] }, slug)).toBeNull()
  })
  it('rejects an impossible observation date rather than displaying a different day', () => {
    expect(parsePublicProjectUpdates({ projectSlug: slug, updates: [{ ...published, observedOn: '2026-02-31' }] }, slug)).toBeNull()
  })
  it('keeps publication date, optional observed date and next visit distinct', () => {
    expect(parsePublicProjectUpdates({ projectSlug: slug, updates: [{ ...published, observedOn: null, nextCheckOn: null }] }, slug))
      .toEqual([{ ...published, observedOn: null, nextCheckOn: null }])
  })
})

describe('public field diary postponements', () => {
  const report = {
    ...published,
    id: '00c79e4a-392b-4cad-9600-f2d7ee1774c6',
    observedOn: null,
    reportedOn: '2026-12-11',
    noteKind: 'report',
  }
  it('accepts old observations next to reports and keeps the dates distinct', () => {
    const { noteKind: _, ...projectedReport } = report
    expect(parsePublicProjectUpdates({ projectSlug: slug, updates: [published, report] }, slug))
      .toEqual([published, projectedReport])
    expect(parsePublicProjectUpdates({
      projectSlug: slug,
      updates: [{ ...published, noteKind: 'observation', reportedOn: null }],
    }, slug)).toEqual([published])
  })
  it.each([
    { observedOn: '2026-12-10' },
    { reportedOn: '2026-02-31' },
    { reportedOn: null },
    { nextCheckOn: '2026-12-10' },
    { noteKind: 'observation' },
    { noteKind: 'unknown' },
  ])('does not silently reinterpret invalid report payload %j', (invalid) => {
    expect(parsePublicProjectUpdates({
      projectSlug: slug,
      updates: [{ ...report, ...invalid }],
    }, slug)).toBeNull()
  })
  it('never exposes internal fields for a report', () => {
    const { noteKind: _, ...projectedReport } = report
    expect(parsePublicProjectUpdates({
      projectSlug: slug,
      updates: [{
        ...report,
        creatorId: 'private',
        internalNote: 'privée',
        creationFingerprint: 'private',
        email: 'fixture@example.invalid',
      }],
    }, slug)).toEqual([projectedReport])
  })
})
