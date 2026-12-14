'use client'

import type { ReactNode } from 'react'
import { useFormStatus } from 'react-dom'
import { AuthSubmitButton } from '../_components/auth-submit-button'

export function MemberSubmit({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus()
  return <AuthSubmitButton loading={pending}>{children}</AuthSubmitButton>
}
