import type { Advantage, ExperienceSlot } from './mock-advantages'

function calendarTime(iso: string) {
  return new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '')
}

export function buildExperienceCalendarUrl(
  slot: ExperienceSlot,
  advantage: Pick<Advantage, 'title' | 'partner' | 'address' | 'location'>,
) {
  const url = new URL('https://calendar.google.com/calendar/r/eventedit')
  url.search = new URLSearchParams({
    action: 'TEMPLATE',
    dates: `${calendarTime(slot.startsAt)}/${calendarTime(slot.endsAt)}`,
    stz: 'Europe/Brussels',
    etz: 'Europe/Brussels',
    text: advantage.title,
    location: advantage.address ?? advantage.location,
    details: `Réservation Make the Change · ${advantage.partner}`,
  }).toString()
  return url.toString()
}
