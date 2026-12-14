import { NextRequest } from 'next/server'
import { isSandboxLocale, isSlug } from '@/lib/lisiaro/stripe-sandbox-contract'
import { readStripeSandboxResult } from '@/lib/lisiaro/stripe-sandbox-checkout'
import { stripeSandboxResultView } from '@/lib/lisiaro/stripe-sandbox-result-view'
import { getStripeSandboxConfig, getStripeSandboxViewer, sameStripeSandboxHost, sandboxHeaders, stripeSandboxCookie } from '@/lib/lisiaro/stripe-sandbox-security'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const config = getStripeSandboxConfig(new URL(request.url).origin)
  if (!config || !sameStripeSandboxHost(config, request)) return new Response(null, { status: 404, headers: sandboxHeaders })
  const viewer = getStripeSandboxViewer(config, request.cookies.get(stripeSandboxCookie)?.value)
  if (!viewer) return new Response(null, { status: 403, headers: sandboxHeaders })
  const args = request.nextUrl.searchParams
  const requestedLocale = args.get('locale')
  const locale = isSandboxLocale(requestedLocale) ? requestedLocale : 'fr'
  if (args.get('cancel') === '1' && !args.has('session_id')) {
    const slug = args.get('project')
    return stripeSandboxResultView({ locale, state:'cancelled', slug:isSlug(slug) ? slug : null })
  }
  const id = args.get('session_id')
  const result = id && await readStripeSandboxResult(id, viewer, config)
  if (!result) return stripeSandboxResultView({ locale, state:'missing', slug:null })
  return stripeSandboxResultView({ ...result, state:result.paid ? 'paid' : 'pending' })
}
