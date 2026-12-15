'use server'

import type { ServerActionState } from '@/lib/server-actions'

// Keep older submissions fail-closed while the public page only offers email.
export async function sendContactMessage(
  _prev: ServerActionState,
  _formData: FormData,
): Promise<ServerActionState> {
  return {
    success: false,
    formError: 'Message non envoyé. Écrivez à hello@makethechange.app depuis votre messagerie.',
  }
}
