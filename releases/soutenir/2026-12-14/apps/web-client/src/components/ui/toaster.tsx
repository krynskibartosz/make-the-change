'use client'

import { ToastProvider, ToastViewport } from '@make-the-change/core/ui'
import type { PropsWithChildren } from 'react'
import dynamic from 'next/dynamic'
import { toastManager, useToast } from '@/components/ui/use-toast'

const ToastWithIcon = dynamic(
  () => import('@/components/ui/toast').then((module) => module.ToastWithIcon),
  { ssr: false },
)

function ToastList() {
  const { toasts } = useToast()
  return toasts.map((toast) => <ToastWithIcon key={toast.id} toast={toast} />)
}

export function Toaster({ children }: PropsWithChildren) {
  return (
    <ToastProvider toastManager={toastManager}>
      {children}
      <ToastViewport className="empty:pointer-events-none" />
      <ToastList />
    </ToastProvider>
  )
}
