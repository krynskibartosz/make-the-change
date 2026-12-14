import { getCurrentMember } from '@/lib/lisiaro/member-session'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import { supportPilotEnabled, supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'
import { getSupportPilotProfile } from '@/lib/support-pilot/session'
import { createClient } from '@/lib/supabase/server'

export const dynamic = 'force-dynamic'
const headers = { 'Cache-Control': 'private, no-store', 'Cross-Origin-Resource-Policy': 'same-origin' }

export async function GET() {
  const answer = (account: 'guest' | 'trial' | 'member', name?: string) =>
    Response.json({ account, ...(name ? { name: name.trim().slice(0, 100) } : {}) }, { headers })
  try {
    const member = await getCurrentMember()
    if (member) return answer('member', member.name ?? undefined)
    if (supportVerifiedAccountEnabled) {
      const account = await getSupportPilotProfile()
      if (account) return answer('member', account.displayName)
      if (supportPilotEnabled) return answer('guest')
    }
    if (isMockDataSource) return answer(await getMockViewerSession() ? 'trial' : 'guest')
    const supabase = await createClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    if (error && error.name !== 'AuthSessionMissingError') return Response.json({}, { status: 503, headers })
    return answer(user ? 'member' : 'guest')
  } catch {
    return Response.json({}, { status: 503, headers })
  }
}
