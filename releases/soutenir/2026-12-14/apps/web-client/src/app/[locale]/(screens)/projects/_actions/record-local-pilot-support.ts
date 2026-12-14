'use server'

import { MOCK_PROJECT_CORAL_SLUG } from '@/lib/mock/mock-ids'

type Result = 'unlinked' | 'recorded' | 'unavailable'

export async function recordLocalPilotSupport(
  slug: string,
  amountEur: number,
  requestId: string,
): Promise<Result> {
  if (
    process.env.NODE_ENV !== 'development' ||
    process.env.MTC_LISIARO_PREVIEW !== '1' ||
    process.env.MTC_APP_SURFACE !== 'support' ||
    process.env.NEXT_PUBLIC_MTC_DATA_SOURCE !== 'mock' ||
    slug !== MOCK_PROJECT_CORAL_SLUG
  ) return 'unlinked'

  const origin = process.env.LISIARO_PARTNER_SUPPORT_PILOT_ORIGIN
  const token = process.env.LISIARO_PARTNER_SUPPORT_PILOT_TOKEN
  if (!origin || !token) return 'unlinked'
  if (
    !/^http:\/\/127\.0\.0\.1:[1-9]\d{0,4}$/.test(origin) ||
    !/^[a-f0-9]{64}$/.test(token) ||
    !Number.isSafeInteger(amountEur) || amountEur < 1 || amountEur > 10000 ||
    typeof requestId !== 'string' || requestId.length !== 36
  ) return 'unavailable'

  try {
    const endpoint = new URL('/api/support-preview/projects/' + MOCK_PROJECT_CORAL_SLUG + '/intentions', origin)
    const result = await fetch(endpoint, {
      method: 'POST',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(3500),
      headers: { 'content-type': 'application/json', origin, 'x-lisiaro-pilot-token': token },
      body: JSON.stringify({ requestId, amountEur }),
    })
    return result.ok && (await result.json()).recorded === true ? 'recorded' : 'unavailable'
  } catch {
    return 'unavailable'
  }
}
