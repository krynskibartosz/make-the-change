export type MemberLocale = 'fr' | 'en' | 'nl'
export const memberLocale = (locale: string): MemberLocale => locale === 'en' || locale === 'nl' ? locale : 'fr'

export const MEMBER_COOKIE = '__Host-lisiaro-member'
export const RECOVERY_COOKIE = '__Host-lisiaro-member-reset'
export const isMemberCookie = (name: string) => /^__Host-lisiaro-member(?:-code-verifier)?(?:\.[0-9]+)?$/.test(name)

export function memberEmail(value: FormDataEntryValue | null) {
  if (typeof value !== 'string') return null
  const email = value.trim().toLowerCase()
  return email.length <= 254 && /^[^\s@\u0000-\u001f]+@[^\s@\u0000-\u001f]+\.[^\s@\u0000-\u001f]+$/u.test(email) ? email : null
}

export function memberName(value: unknown) {
  if (typeof value !== 'string' || /[\u0000-\u001f\u007f]/u.test(value)) return null
  const name = value.trim().replace(/\s+/gu, ' ')
  return name.length >= 2 && name.length <= 100 ? name : null
}

export function validNewPassword(value: FormDataEntryValue | null, repeat: FormDataEntryValue | null): value is string {
  return typeof value === 'string' && value === repeat && [...value].length >= 15 && new TextEncoder().encode(value).length <= 72
}

export type MemberIdentity = { id: string; email: string; name: string | null }

export function confirmedMember(user: {
  id: string
  email?: string
  email_confirmed_at?: string
  is_anonymous?: boolean
  user_metadata?: Record<string, unknown>
} | null, subject?: string): MemberIdentity | null {
  if (!user || (subject !== undefined && user.id !== subject) || user.is_anonymous === true || !user.email_confirmed_at || !user.email ||
      !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(user.id)) return null
  return { id: user.id, email: user.email, name: memberName(user.user_metadata?.lisiaro_member_display_name) }
}

export function memberToken(value: unknown) {
  return typeof value === 'string' && /^[a-zA-Z0-9_-]{20,256}$/.test(value) ? value : null
}
