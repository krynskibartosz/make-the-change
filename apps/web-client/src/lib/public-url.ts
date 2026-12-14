import { asString } from '@/lib/type-guards'

export const FALLBACK_PUBLIC_APP_URL = 'https://lisiaro.vercel.app'
const LISIARO_ATLAS_URL = 'https://lisiaro-atlas.vercel.app'

export function getPublicAppUrl() {
  const branded = process.env.MTC_LISIARO_PREVIEW === '1'
  const fallback = branded && process.env.MTC_APP_SURFACE === 'learn' ? LISIARO_ATLAS_URL : FALLBACK_PUBLIC_APP_URL
  const candidate =
    asString(process.env.NEXT_PUBLIC_SITE_URL).trim() ||
    asString(process.env.NEXT_PUBLIC_APP_URL).trim() ||
    (branded ? fallback : '') ||
    (asString(process.env.VERCEL_URL).trim()
      ? `https://${asString(process.env.VERCEL_URL).trim()}`
      : fallback)

  try {
    const url = new URL(candidate)
    return url.toString().replace(/\/$/, '')
  } catch {
    return fallback
  }
}

export function buildPublicAppUrl(pathname: string) {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`
  return new URL(normalizedPath, `${getPublicAppUrl()}/`).toString()
}
