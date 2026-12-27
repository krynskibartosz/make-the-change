'use client'

import { useEffect, type ComponentProps, type MouseEvent, type Dispatch, type SetStateAction } from 'react'
import { Link } from '@/i18n/navigation'

const KEY = 'lisiaro:history-return'
type Filter = 'all' | 'support'
type Snapshot = {id:string; surface:'mobile'|'desktop'; filter:Filter; scroll:number; path:string; now:number}

function readSnapshot(): Snapshot | null {
  try {
    const data = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Snapshot | null
    if (!data || data.path !== location.pathname || Date.now() - data.now > 30 * 60 * 1000 ||
      typeof data.id !== 'string' || (data.filter !== 'all' && data.filter !== 'support') ||
      !Number.isFinite(data.scroll) || data.scroll < 0) return null
    return data
  } catch { return null }
}

export function useRestoreSupportFilter<T extends string>(surface: Snapshot['surface'], setFilter: Dispatch<SetStateAction<T>>) {
  useEffect(() => {
    const saved = readSnapshot()
    if (saved?.surface === surface) setFilter(saved.filter as T)
  }, [setFilter, surface])
}

export function useRestoreSupportPosition() {
  useEffect(() => {
    const saved = readSnapshot()
    if (!saved) return
    const savedId = saved.id
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const node = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-history-support-id]'))
          .find(item => item.dataset.historySupportId === savedId && item.getClientRects().length > 0)
        if (!node) return
        const shell = node.closest<HTMLElement>('[data-lisiaro-contributions]')
        if (shell) shell.scrollTop = saved.scroll
        node.focus({preventScroll:true})
        const r = node.getBoundingClientRect()
        if (r.bottom < 0 || r.top > window.innerHeight) node.scrollIntoView({block:'nearest'})
        try { sessionStorage.removeItem(KEY) } catch {}
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [])
}

type Props = Omit<ComponentProps<typeof Link>, 'href'|'onClick'|'prefetch'> & {
  supportId:string
  surface:Snapshot['surface']
  filter:string
  enabled?:boolean
}
export function HistorySupportLink({supportId, surface, filter, enabled=true, ...props}:Props) {
  function remember(event:MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return
    const snapshot:Snapshot = {
      id:supportId, surface, filter:filter === 'support' ? 'support':'all',
      scroll:event.currentTarget.closest<HTMLElement>('[data-lisiaro-contributions]')?.scrollTop ?? 0,
      path:location.pathname, now:Date.now(),
    }
    try { sessionStorage.setItem(KEY, JSON.stringify(snapshot)) } catch {}
  }
  if (!enabled) return <Link {...props} href={`/transactions/${encodeURIComponent(supportId)}?type=support`} />
  return <Link {...props} href={`/profile/contributions/support/${encodeURIComponent(supportId)}`} prefetch={false}
    data-history-support-id={supportId} onClick={remember} />
}
