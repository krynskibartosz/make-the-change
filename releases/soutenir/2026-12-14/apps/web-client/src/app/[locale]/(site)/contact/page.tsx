'use client'

import { LisiaroMarketingCompact } from '@/app/[locale]/(site)/(home)/lisiaro-marketing-compact'
import { ArrowUpRight, ChevronLeft, Handshake, HelpCircle, Mail } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import { ContactEditorialDesktop } from '@/app/[locale]/_components/editorial-desktop'
import { Link } from '@/i18n/navigation'

const mobileCopy = {
  fr: {
    back: 'Retour', kicker: 'Gardons le lien', title: 'Comment pouvons-nous vous aider ?',
    lead: 'Pour une question sur Lisiaro, commencez par la FAQ. Si vous portez un projet, vous pouvez préparer votre fiche.',
    unavailable: 'L’e-mail est momentanément indisponible.', help: 'Consulter la FAQ', partner: 'Devenir partenaire',
  },
  en: {
    back: 'Back', kicker: 'Get in touch', title: 'How can we help?',
    lead: 'Start with the FAQ if you have a question. If you run a project, you can prepare your project brief.',
    unavailable: 'Email is temporarily unavailable.', help: 'Read the FAQ', partner: 'Become a partner',
  },
  nl: {
    back: 'Terug', kicker: 'Neem contact op', title: 'Hoe kunnen we helpen?',
    lead: 'Heb je een vraag over Lisiaro? Bekijk de veelgestelde vragen. Als je een project leidt, kun je je projectfiche voorbereiden.',
    unavailable: 'Contact via e-mail is tijdelijk niet beschikbaar.', help: 'Lees de veelgestelde vragen', partner: 'Partner worden',
  },
} as const

export default function ContactPage() {
  const router = useRouter()
  const locale = useLocale()
  const t = locale === 'en' ? mobileCopy.en : locale === 'nl' ? mobileCopy.nl : mobileCopy.fr

  return (
    <>
      <ContactEditorialDesktop locale={locale} />
      <div data-lisiaro-editorial-mobile="" data-mtc-wide-info="contact" className="fixed inset-0 z-40 flex h-[100dvh] w-full flex-col overflow-y-auto overflow-x-hidden overscroll-y-contain bg-background pb-10 text-foreground lg:block">
        <header className="fixed left-0 right-0 top-0 z-50 border-b border-border bg-background/90 px-4 pb-3 pt-[max(0.75rem,env(safe-area-inset-top))] backdrop-blur-xl">
          <div className="relative flex h-12 items-center lg:mx-auto lg:max-w-[66rem] lg:px-6">
            <button type="button" onClick={() => router.back()} aria-label={t.back} className="flex h-11 w-11 items-center justify-center rounded-full bg-muted hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="ms-auto"><LisiaroMarketingCompact locale={locale} active="/contact" /></div>
          </div>
        </header>

        <div className="relative z-10 mx-auto w-full max-w-[42rem] px-6 pb-10 pt-24">
          <p className="mb-3 text-xs font-bold uppercase tracking-widest text-primary">{t.kicker}</p>
          <h1 className="mb-3 text-balance text-4xl font-black leading-tight tracking-tighter text-foreground">{t.title}</h1>
          <p className="mb-7 text-pretty text-sm leading-relaxed text-muted-foreground">{t.lead}</p>

          <p className="mb-5 flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm">
            <Mail className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>{t.unavailable}</span>
          </p>

          <div className="grid grid-cols-1 gap-3 min-[375px]:grid-cols-2">
            <Link href="/faq" className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <HelpCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{t.help}</span>
            </Link>
            <Link href="/partners" className="flex min-h-14 items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <Handshake className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="min-w-0 flex-1">{t.partner}</span>
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </>
  )
}
