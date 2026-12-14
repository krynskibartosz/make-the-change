import 'server-only'

import { isMockDataSource } from '@/lib/mock/data-source'
import { supportPilotEnabled } from './config'

export const publicSupportTrialAvailable =
  isMockDataSource &&
  process.env.MTC_APP_SURFACE === 'support' &&
  !supportPilotEnabled

export function publicTrialOnlyMessage(locale: string) {
  if (locale === 'en') return 'Use the trial profile. No email or password is needed.'
  if (locale === 'nl') return 'Gebruik het demoprofiel. Je hebt geen e-mail of wachtwoord nodig.'
  return 'Utilise le profil fictif. Aucun e-mail ni mot de passe n’est nécessaire.'
}
