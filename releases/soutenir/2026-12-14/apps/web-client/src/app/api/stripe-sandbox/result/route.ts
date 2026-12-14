import { NextRequest } from 'next/server'
import { isSandboxLocale, isSlug, sandboxCopy } from '@/lib/lisiaro/stripe-sandbox-contract'
import { readStripeSandboxResult, sandboxBackPath } from '@/lib/lisiaro/stripe-sandbox-checkout'
import { getStripeSandboxConfig, getStripeSandboxViewer, sameStripeSandboxHost, sandboxHeaders, stripeSandboxCookie, stripeSandboxHtml } from '@/lib/lisiaro/stripe-sandbox-security'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const config = getStripeSandboxConfig(new URL(request.url).origin)
  if (!config || !sameStripeSandboxHost(config, request)) return new Response(null, { status: 404, headers: sandboxHeaders })
  const viewer = getStripeSandboxViewer(config, request.cookies.get(stripeSandboxCookie)?.value)
  if (!viewer) return new Response(null, { status: 403, headers: sandboxHeaders })
  const args = request.nextUrl.searchParams
  const requestedLocale = args.get('locale')
  const lang = isSandboxLocale(requestedLocale) ? requestedLocale : 'fr'
  const copy = sandboxCopy(lang)
  if (args.get('cancel') === '1' && !args.has('session_id')) {
    const slug = args.get('project')
    const back = sandboxBackPath(lang, isSlug(slug) ? slug : null)
    return stripeSandboxHtml(`<h1>${copy.cancelled}</h1><p>${copy.preserved}</p><a href="${back}">${copy.back}</a>`, 200, lang)
  }
  const id = args.get('session_id')
  const result = id && await readStripeSandboxResult(id, viewer, config)
  if (!result) {
    return stripeSandboxHtml(`<h1>${copy.waiting}</h1><p>${copy.end}</p><a href="/${lang}/projects">${copy.back}</a>`, 404, lang)
  }
  const localized = sandboxCopy(result.locale)
  const back = sandboxBackPath(result.locale, result.slug)
  const amount = new Intl.NumberFormat(result.locale, { style: 'currency', currency: 'EUR' }).format(result.amountCents / 100)
  return stripeSandboxHtml(`<h1>${result.paid ? localized.paid : localized.waiting}</h1><p>${amount}</p><p>${localized.end}</p><a href="${back}">${localized.back}</a>`, 200, result.locale)
}
