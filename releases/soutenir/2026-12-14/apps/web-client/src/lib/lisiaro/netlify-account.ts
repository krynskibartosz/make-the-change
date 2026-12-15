import 'server-only'
import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { getUser, getSettings } from '@netlify/identity'
import { netlifyIdentityAvailable } from './netlify-account-rules'

export const netlifyIdentityEnabled =
  process.env.MTC_APP_SURFACE === 'support' &&
  process.env.NEXT_PUBLIC_MTC_DATA_SOURCE === 'mock' &&
  process.env.MTC_SUPPORT_NETLIFY_IDENTITY_ENABLED === '1' &&
  process.env.MTC_SUPPORT_AUTH_INVITED !== '1' &&
  process.env.MTC_SUPPORT_AUTH_PILOT !== '1' &&
  process.env.MTC_SUPPORT_MEMBER_MODE !== 'email' &&
  process.env.MTC_SUPPORT_MEMBER_MODE !== 'login'

export async function netlifyAccountEnabledForRequest() {
  return netlifyIdentityEnabled && netlifyIdentityAvailable((await headers()).get('host'))
}

export const getNetlifyMember = cache(async () => {
  if (!(await netlifyAccountEnabledForRequest()) || !(await cookies()).has('nf_jwt')) return null
  try {
    const [user, settings] = await Promise.all([getUser(), getSettings()])
    if (settings.autoconfirm !== false || !user?.confirmedAt || !user.id || !user.email) return null
    // Do not infer access to Studio, checkout, or mock data from the member session.
    return { id: user.id, email: user.email }
  } catch {
    return null
  }
})

// A private asset endpoint must check this too: hiding the <img> is not access control.
export async function isNetlifyMemberOwner() {
  const ownerId = process.env.MTC_SUPPORT_NETLIFY_OWNER_USER_ID
  return Boolean(ownerId && ownerId === (await getNetlifyMember())?.id)
}
