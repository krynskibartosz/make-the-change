'use server'

import { createClient } from '@/lib/supabase/server'
import { hostedLisiaroEnabled, recordHostedLisiaroSimulation } from '@/lib/lisiaro/lisiaro-data'

export async function recordHostedSupport(slug: string, amountEur: number, requestId: string):
  Promise<'unlinked'|'recorded'|'sign-in-required'|'unavailable'> {
  if (!hostedLisiaroEnabled() || process.env.LISIARO_SHARED_AUTH !== '1') return 'unlinked'
  if (process.env.NEXT_PUBLIC_SUPABASE_URL !== process.env.LISIARO_SUPABASE_URL) return 'unavailable'
  if (!Number.isFinite(amountEur) || amountEur < 1 || amountEur > 10000) return 'unavailable'
  try {
    const client = await createClient()
    const { data: { session } } = await client.auth.getSession()
    if (!session?.access_token) return 'sign-in-required'
    // The actual token is verified by Supabase and the database function checks auth.uid().
    const { data: { user }, error } = await client.auth.getUser(session.access_token)
    if (error || !user || user.is_anonymous) return 'sign-in-required'
    return await recordHostedLisiaroSimulation(slug, requestId, Math.round(amountEur * 100), session.access_token)
      ? 'recorded' : 'unavailable'
  } catch { return 'unavailable' }
}
