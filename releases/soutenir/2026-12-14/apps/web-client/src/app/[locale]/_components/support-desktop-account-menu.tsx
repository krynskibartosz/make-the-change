'use client'

import { BookOpen, ChevronDown, CircleHelp, Compass, LogIn, LogOut, Monitor, Moon, ReceiptText, Settings2, Sun, Wallet } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { useTheme } from 'next-themes'
import { Link } from '@/i18n/navigation'
import { logout } from '@/app/[locale]/(auth)/actions'
import { SupportDesktopPortrait } from './support-desktop-portrait'

const labels = {
  fr: { profile:'Profil', menu:'Menu du compte', carnet:'Mon carnet', history:'Historique', wallet:'Portefeuille de crédits', settings:'Paramètres', appearance:'Apparence', light:'Clair', system:'Système', dark:'Sombre', help:'Aide', discover:'Découvrir Lisiaro', login:'Se connecter', logout:'Se déconnecter', heading:'Espace personnel', trial:'Session d’essai' },
  en: { profile:'Profile', menu:'Account menu', carnet:'My journal', history:'Activity history', wallet:'Credits wallet', settings:'Settings', appearance:'Appearance', light:'Light', system:'System', dark:'Dark', help:'Help', discover:'Discover Lisiaro', login:'Sign in', logout:'Sign out', heading:'Personal space', trial:'Trial session' },
  nl: { profile:'Profiel', menu:'Accountmenu', carnet:'Mijn dagboek', history:'Activiteit', wallet:'Tegoedportemonnee', settings:'Instellingen', appearance:'Weergave', light:'Licht', system:'Systeem', dark:'Donker', help:'Hulp', discover:'Ontdek Lisiaro', login:'Inloggen', logout:'Uitloggen', heading:'Persoonlijke ruimte', trial:'Proefsessie' },
} as const
const modes = [{id:'light',icon:Sun},{id:'system',icon:Monitor},{id:'dark',icon:Moon}] as const
type Account = { account: 'guest' | 'trial' | 'member'; name?: string }

export function SupportDesktopAccountMenu({ language, path, active }: { language: keyof typeof labels; path: string; active?: boolean }) {
  const t = labels[language]
  const id = useId()
  const wrap = useRef<HTMLDivElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [session, setSession] = useState<Account | null>(null)
  const { theme, setTheme, forcedTheme } = useTheme()
  useEffect(() => { setOpen(false); setSession(null) }, [path])
  useEffect(() => {
    if (!open) return
    const request = new AbortController()
    void fetch('/api/profile/account-menu', { signal:request.signal, credentials:'same-origin', cache:'no-store' })
      .then(async r => { if (!r.ok) return; const value=await r.json() as Account
        if (!request.signal.aborted && ['guest','trial','member'].includes(value.account)) setSession(value)
      }).catch(() => {})
    const outside = (e: PointerEvent) => { if (e.target instanceof Node && !wrap.current?.contains(e.target)) setOpen(false) }
    const desktop = window.matchMedia('(min-width:48rem)')
    const viewport = () => { if (!desktop.matches) setOpen(false) }
    document.addEventListener('pointerdown', outside)
    desktop.addEventListener('change', viewport)
    return () => { request.abort(); document.removeEventListener('pointerdown', outside); desktop.removeEventListener('change', viewport) }
  }, [open])
  return (
    <div ref={wrap} data-lisiaro-account-menu
      onBlur={e=>{ if (e.relatedTarget instanceof Node && !e.currentTarget.contains(e.relatedTarget)) setOpen(false) }}
      onKeyDown={e=>{ if (open && e.key==='Escape') { e.preventDefault(); e.stopPropagation(); setOpen(false); trigger.current?.focus({preventScroll:true}) } }}>
      <button ref={trigger} type="button" data-mtc-profile-nav data-account-active={active || undefined}
        aria-expanded={open} aria-controls={id} onClick={event => {
          // Safari does not always focus a button after a pointer click.
          // Keep Escape and its focus return inside the same disclosure.
          event.currentTarget.focus({ preventScroll: true })
          setOpen(value => !value)
        }}>
        <SupportDesktopPortrait path={path} /><span>{t.profile}</span><ChevronDown size={14} aria-hidden />
      </button>
      <div id={id} data-account-panel hidden={!open}>
        {open && <>
          <div data-account-heading>{session?.account==='trial' ? t.trial : session?.name || t.heading}</div>
          <div data-account-group>
            <Link href="/profile" onClick={()=>setOpen(false)}><BookOpen size={17} aria-hidden />{t.carnet}</Link>
            <Link href="/profile/contributions" prefetch={false} onClick={()=>setOpen(false)}><ReceiptText size={17} aria-hidden />{t.history}</Link>
            <Link href="/advantages/balance" prefetch={false} onClick={()=>setOpen(false)}><Wallet size={17} aria-hidden />{t.wallet}</Link>
            <Link href="/profile/settings" onClick={()=>setOpen(false)}><Settings2 size={17} aria-hidden />{t.settings}</Link>
          </div>
          <fieldset data-account-theme disabled={Boolean(forcedTheme)}>
            <legend>{t.appearance}</legend>
            <div>{modes.map(({id:mode, icon:Icon})=><label key={mode}>
              <input type="radio" name={id} value={mode} checked={(forcedTheme || theme || 'system')===mode} onChange={()=>setTheme(mode)} />
              <span><Icon size={15} aria-hidden />{t[mode]}</span>
            </label>)}</div>
          </fieldset>
          <div data-account-group>
            <Link href="/faq" onClick={()=>setOpen(false)}><CircleHelp size={17} aria-hidden />{t.help}</Link>
            <Link href="/discover" prefetch={false} onClick={()=>setOpen(false)}><Compass size={17} aria-hidden />{t.discover}</Link>
            {session?.account==='guest' && <Link href="/login" prefetch={false} onClick={()=>{trigger.current?.focus({preventScroll:true});setOpen(false)}}><LogIn size={17} aria-hidden />{t.login}</Link>}
            {session && session.account!=='guest' && <form action={logout}><button data-account-logout type="submit"><LogOut size={17} aria-hidden />{t.logout}</button></form>}
          </div>
        </>}
      </div>
    </div>
  )
}
