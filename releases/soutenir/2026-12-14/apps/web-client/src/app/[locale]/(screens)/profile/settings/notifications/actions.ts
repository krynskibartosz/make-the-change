'use server'

import { revalidatePath } from 'next/cache'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getCurrentMockUserPreferences, setMockUserPreferences } from '@/lib/mock/mock-user-preferences-server'
import { createClient } from '@/lib/supabase/server'
import { isRecord } from '@/lib/type-guards'
import { isNotificationKey } from './preference-keys'

export async function saveNotificationPreference(key: unknown, checked: unknown): Promise<{ ok: boolean }> {
  if (!isNotificationKey(key) || typeof checked !== 'boolean') return { ok: false }

  if (isMockDataSource) {
    const preferences = await getCurrentMockUserPreferences()
    if (!preferences) return { ok: false }
    await setMockUserPreferences({
      ...preferences,
      notificationPreferences: { ...preferences.notificationPreferences, [key]: checked },
    })
  } else {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { ok: false }
    const { data: profile, error: readError } = await supabase
      .from('profiles').select('notification_preferences').eq('id', user.id).single()
    if (readError || !profile) return { ok: false }
    const current = isRecord(profile.notification_preferences) ? profile.notification_preferences : {}
    const { error } = await supabase.from('profiles')
      .update({ notification_preferences: { ...current, [key]: checked } }).eq('id', user.id)
    if (error) return { ok: false }
  }
  revalidatePath('/[locale]/profile/settings/notifications', 'page')
  return { ok: true }
}
