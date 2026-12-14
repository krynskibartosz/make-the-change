import { NextRequest, NextResponse } from 'next/server'
import { parseSandboxChoice } from '@/lib/lisiaro/stripe-sandbox-contract'
import { resolveSandboxQuote, startStripeSandboxSession } from '@/lib/lisiaro/stripe-sandbox-checkout'
import { getStripeSandboxConfig, getStripeSandboxViewer, readSandboxBody, sameStripeSandboxHost, sandboxHeaders, stripeSandboxCookie } from '@/lib/lisiaro/stripe-sandbox-security'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'
const fail = (status: number) => NextResponse.json({ ok: false }, { status, headers: sandboxHeaders })

export async function POST(request: NextRequest) {
  const config = getStripeSandboxConfig(new URL(request.url).origin)
  if (!config || !sameStripeSandboxHost(config, request)) return fail(404)
  if (request.headers.get('origin') !== config.origin) return fail(403)
  const viewer = getStripeSandboxViewer(config, request.cookies.get(stripeSandboxCookie)?.value)
  if (!viewer) return fail(403)
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') return fail(415)
  const body = await readSandboxBody(request, 1500)
  if (!body) return fail(400)
  let input: unknown
  try { input = JSON.parse(body) } catch { return fail(400) }
  const choice = parseSandboxChoice(input, Date.now())
  if (!choice) return fail(400)
  try {
    const quote = await resolveSandboxQuote(choice)
    if (!quote) return fail(409)
    const url = await startStripeSandboxSession(choice, quote, viewer, config)
    return NextResponse.json({ url }, { headers: sandboxHeaders })
  } catch {
    return fail(502)
  }
}
