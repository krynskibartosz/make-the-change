import { NextResponse } from 'next/server'
import { canEnterSandbox, getStripeSandboxConfig, grantStripeSandboxViewer, readSandboxBody, sameStripeSandboxHost, sandboxHeaders, stripeSandboxCookie, stripeSandboxHtml } from '@/lib/lisiaro/stripe-sandbox-security'
import { isSandboxLocale, sandboxAccessPath } from '@/lib/lisiaro/stripe-sandbox-contract'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const disabled = () => new Response(null, { status: 404, headers: sandboxHeaders })
function form(locale: 'fr' | 'en' | 'nl') {
  return `<h1>Accès au test Stripe</h1><p>Le paiement se déroule chez Stripe, en mode test. Utilisez des données fictives. Aucun débit, envoi ni changement de compte réel.</p><form method="post" action="${sandboxAccessPath}"><input type="hidden" name="locale" value="${locale}"><label for="code">Code de l’espace d’essai</label><input id="code" name="code" type="password" maxlength="36" autocomplete="off" required><button>Ouvrir Lisiaro test</button></form>`
}

export function GET(request: Request) {
  const config = getStripeSandboxConfig(new URL(request.url).origin)
  if (!config || !sameStripeSandboxHost(config, request)) return disabled()
  const locale = new URL(request.url).searchParams.get('locale')
  // A native form needs a same-origin referrer policy so browsers send Origin on POST.
  // Never weaken the POST origin check: other origins must still be rejected.
  return stripeSandboxHtml(form(isSandboxLocale(locale) ? locale : 'fr'), 200, 'fr', 'same-origin')
}

export async function POST(request: Request) {
  const config = getStripeSandboxConfig(new URL(request.url).origin)
  if (!config || !sameStripeSandboxHost(config, request)) return disabled()
  if (request.headers.get('origin') !== config.origin ||
      request.headers.get('content-type')?.split(';')[0] !== 'application/x-www-form-urlencoded') {
    return new Response(null, { status: 403, headers: sandboxHeaders })
  }
  const body = await readSandboxBody(request, 300)
  if (body === null) return new Response(null, { status: 400, headers: sandboxHeaders })
  const values = new URLSearchParams(body)
  const candidate = values.get('locale')
  const locale = isSandboxLocale(candidate) ? candidate : 'fr'
  if (values.getAll('code').length !== 1 || !canEnterSandbox(config, values.get('code'))) {
    return stripeSandboxHtml('<p role="alert">Accès refusé.</p>' + form(locale), 403, 'fr', 'same-origin')
  }
  const { value, expires } = grantStripeSandboxViewer(config)
  const response = NextResponse.redirect(new URL(`/${locale}/projects`, config.origin), 303)
  for (const [k,v] of Object.entries(sandboxHeaders)) response.headers.set(k,v)
  response.cookies.set(stripeSandboxCookie, value, { secure: true, httpOnly: true, sameSite: 'lax', path: '/', expires })
  return response
}
