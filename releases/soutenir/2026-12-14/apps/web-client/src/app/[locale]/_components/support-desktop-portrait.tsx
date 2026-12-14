'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { getProfilePortraitRevision, subscribeProfilePortrait } from '@/lib/support-pilot/avatar-events'

const desktop = '(min-width:48rem)'
const endpoint = '/api/profile/portrait'
const supported = new Set(['image/png', 'image/jpeg', 'image/webp'])
const maxBytes = 1024 * 1024
type Portrait = { initials: string; photo: Blob | null }
let request: { key: string; result: Promise<Portrait | null> } | undefined

function subscribeDesktop(callback: () => void) {
  const query = window.matchMedia(desktop)
  query.addEventListener('change', callback)
  return () => query.removeEventListener('change', callback)
}

function canLoadPortrait() {
  return document.body?.dataset.supportVerifiedPortrait === 'true' && window.matchMedia(desktop).matches
}

function loadPortrait(key: string) {
  // A detail overlay and its underlying tab can render the same nav. Share their request.
  if (request?.key === key) return request.result
  const result = fetch(endpoint, { credentials: 'same-origin', mode: 'same-origin', redirect: 'error', cache: 'no-store' })
    .then(async (response) => {
      if (!response.ok) return null
      const initials = Array.from(decodeURIComponent(response.headers.get('x-lisiaro-profile-initials') ?? '')).slice(0, 4).join('')
      if (!supported.has(response.headers.get('content-type')?.split(';')[0] ?? '') ||
          Number(response.headers.get('content-length')) > maxBytes) return { initials, photo: null }
      const blob = await response.blob()
      return { initials, photo: blob.size > 0 && blob.size <= maxBytes ? blob : null }
    })
    .catch(() => null)
  request = { key, result }
  return result
}

export function SupportDesktopPortrait({ path }: { path: string }) {
  const enabled = useSyncExternalStore(subscribeDesktop, canLoadPortrait, () => false)
  const revision = useSyncExternalStore(subscribeProfilePortrait, getProfilePortraitRevision, () => 0)
  const key = enabled ? `${path}:${revision}` : null
  const [image, setImage] = useState<{ key: string; src?: string; initials: string } | null>(null)

  useEffect(() => {
    if (key === null) return
    let disposed = false
    let src: string | undefined
    void loadPortrait(key).then((portrait) => {
      if (disposed || !portrait) return
      if (portrait.photo) src = URL.createObjectURL(portrait.photo)
      setImage({ key, src, initials: portrait.initials })
    })
    return () => {
      disposed = true
      if (src) URL.revokeObjectURL(src)
    }
  }, [key])

  const current = image?.key === key ? image : null

  return (
    <span aria-hidden="true" data-support-profile-avatar className="relative grid size-8 shrink-0 place-items-center overflow-hidden rounded-full">
      {current?.initials ? <span>{current.initials}</span> : (
        <svg data-support-profile-placeholder aria-hidden="true" focusable="false" width={18} height={18}
          viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
          <circle cx={12} cy={8} r={3.3} />
          <path d="M4.6 20v-1.6c0-3.1 3.2-5 7.4-5s7.4 1.9 7.4 5V20" />
        </svg>
      )}
      {current?.src && (
        // The object URL imports the already authorised response without a second HTTP request.
        // eslint-disable-next-line @next/next/no-img-element
        <img key={current.src} data-support-profile-photo src={current.src} alt="" width={32} height={32}
          className="absolute inset-0 h-full w-full rounded-full object-cover"
          onError={(event) => { event.currentTarget.hidden = true }}
        />
      )}
    </span>
  )
}
