// Target behavior for links authored in rich text or supplied by content.
export const externalLinkAttributes = { target: '_blank', rel: 'noopener noreferrer' } as const
const supportOrigin = 'https://lisiaro-soutien.vercel.app'
const absoluteScheme = /^[a-z][a-z0-9+.-]*:/i
const unsafeUrlCharacters = /[\\\x00-\x1f\x7f]/

export function publicLink(href: string, appOrigin = supportOrigin) {
  const clean = href.trim()
  if (!clean || unsafeUrlCharacters.test(clean)) return null
  let url: URL
  try {
    url = new URL(clean, appOrigin)
  } catch {
    return null
  }
  if (url.protocol === 'mailto:' || url.protocol === 'tel:') return { href: clean }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  if (url.username || url.password) return null
  if (!absoluteScheme.test(clean) && !clean.startsWith('/') && !clean.startsWith('#') && !clean.startsWith('?')) return null
  return url.origin === new URL(appOrigin).origin
    ? { href: clean }
    : { href: clean, ...externalLinkAttributes }
}
