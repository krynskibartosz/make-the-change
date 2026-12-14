import { config, headers, reply } from '../_operator'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export function GET(request: Request) {
  if (!config(request)) return reply(404)
  return new Response('Retour du paiement de test. Cette page ne confirme pas le paiement et ne crée aucune expédition.', {
    headers: { ...headers, 'Content-Type': 'text/plain; charset=utf-8', 'Referrer-Policy': 'no-referrer' },
  })
}
