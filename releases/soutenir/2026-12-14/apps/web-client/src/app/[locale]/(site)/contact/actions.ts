'use server'

import type { ServerActionState } from '@/lib/server-actions'

// Keep older submissions fail-closed while no public contact channel is available.
export async function sendContactMessage(
  _prev: ServerActionState,
  _formData: FormData,
): Promise<ServerActionState> {
  return {
    success: false,
    formError: 'Message non envoyé. Le contact par e-mail est momentanément indisponible.',
  }
}
