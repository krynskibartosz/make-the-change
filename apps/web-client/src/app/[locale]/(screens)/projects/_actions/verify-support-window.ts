'use server'

import { lisiaroProjectSupportState } from '@/lib/lisiaro/lisiaro-data'

export async function verifySupportWindow(slug: string): Promise<'open' | 'closed' | 'unavailable'> {
  const state = await lisiaroProjectSupportState(slug)
  return state === undefined ? 'unavailable' : (state?.supportOpen === false ? 'closed' : 'open')
}
