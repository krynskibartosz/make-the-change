'use client'

import {
  Field,
  FieldControl,
  FieldError,
  FieldLabel,
  Form,
  Input,
  TextArea,
} from '@make-the-change/core/ui'
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  HelpCircle,
  Instagram,
  Linkedin,
  Mail,
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useLocale } from 'next-intl'
import { ContactEditorialDesktop } from '@/app/[locale]/_components/editorial-desktop'
import { useActionState, useState } from 'react'
import { sendContactMessage } from './actions'
import type { ServerActionState } from '@/lib/server-actions'

type Subject = 'bug' | 'partnership' | 'other' | 'order'

export default function ContactPage() {
  const [selectedSubject, setSelectedSubject] = useState<Subject>('bug')
  const [state, formAction, isPending] = useActionState<ServerActionState, FormData>(
    sendContactMessage,
    {},
  )
  const isSent = state.success === true
  const router = useRouter()
  const locale = useLocale()

  return (
    <>
    <ContactEditorialDesktop locale={locale} />
    <div data-lisiaro-editorial-mobile="" data-mtc-wide-info="contact" className="fixed inset-0 z-40 bg-[#0B0F15] h-[100dvh] w-full text-white flex flex-col overflow-y-auto overflow-x-hidden overscroll-y-contain pb-10 lg:block">
      {/* Halo de lumière en haut */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-64 bg-lime-500/5 blur-[100px] pointer-events-none z-0" />

      {/* HEADER - Bouton Retour */}
      <header className="fixed left-0 right-0 top-0 z-50 border-b border-white/5 bg-[#0B0F15]/80 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 backdrop-blur-xl">
        <div className="relative flex h-12 items-center lg:mx-auto lg:max-w-[66rem] lg:px-6">
          <button
            type="button"
            onClick={() => router.back()}
            aria-label="Retour"
            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition active:scale-95"
          >
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>
        </div>
      </header>

      <div className="contents lg:mx-auto lg:grid lg:max-w-[66rem] lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-x-10 lg:px-6 lg:pb-16 lg:pt-28">
      {/* 1. HERO */}
      <div className="px-6 pt-24 pb-8 flex flex-col items-start lg:col-start-1 lg:row-start-1 lg:p-0 lg:pb-8">
        <span className="text-[10px] font-bold tracking-widest text-lime-400 uppercase mb-3 block">
          Gardons le lien
        </span>
        <h1 className="text-4xl font-black text-white hyphens-none tracking-tighter text-balance leading-tight mb-3 lg:text-[clamp(2.5rem,4vw,3.75rem)] lg:leading-[1.03]">
          Comment pouvons-nous vous aider ?
        </h1>
        <p className="text-gray-400 text-sm text-pretty leading-relaxed mb-6">
          Une idée, un partenariat ou un retour sur l'application ? L'équipe lit chaque message avec attention.
        </p>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-lime-400 animate-pulse shrink-0" />
          <span className="text-xs text-gray-500 font-medium"><span className="lg:hidden">Temps de réponse estimé : 24 à 48h</span><span className="hidden lg:inline">Un message à l’équipe</span></span>
        </div>
      </div>

      {/* 2. FAST-TRACKS - Mini Bento */}
      <div className="relative z-10 px-6 pb-10 grid grid-cols-2 gap-3 lg:col-start-1 lg:row-start-2 lg:px-0 lg:pb-0">
        {/* Carte 1 - Email direct */}
        <a
          href="mailto:hello@makethechange.app"
          className="col-span-2 relative p-5 rounded-2xl bg-[#1A1F26] border border-white/5 shadow-sm flex items-center justify-between group cursor-pointer hover:border-white/10 transition"
        >
          <div className="flex items-center gap-4">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-white/5 shrink-0">
              <Mail className="h-5 w-5 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-0.5">Écrire directement</span>
              <span className="text-sm font-bold text-white">hello@makethechange.app</span>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-gray-500 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
        </a>

        {/* Carte 2 - FAQ */}
        <a
          href="/faq"
          className="col-span-1 p-5 rounded-2xl bg-[#1A1F26] border border-white/5 flex flex-col justify-between h-32 group cursor-pointer hover:bg-white/[0.02] transition-colors"
        >
          <div className="flex items-start justify-between">
            <HelpCircle className="h-5 w-5 text-white/80" />
            <ArrowUpRight className="h-4 w-4 text-gray-500 group-hover:text-white transition" />
          </div>
          <span className="text-sm font-bold text-white leading-snug">Consulter<br />la FAQ</span>
        </a>

        {/* Carte 3 - Micro Social Hub */}
        <div className="col-span-1 p-5 rounded-2xl bg-[#1A1F26] border border-white/5 flex flex-col justify-between h-32">
          <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Nos réseaux</span>
          <div className="flex gap-3">
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition"
            >
              <Linkedin className="h-4 w-4 text-white" />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 flex items-center justify-center transition"
            >
              <Instagram className="h-4 w-4 text-white" />
            </a>
          </div>
        </div>
      </div>

      {/* 3. FORMULAIRE - Flat, intégré au fond */}
      <Form
        action={formAction}
        errors={state.errors}
        className="relative z-10 px-6 mb-20 flex flex-col gap-6 lg:col-start-2 lg:row-start-1 lg:row-span-2 lg:mb-0 lg:rounded-[1.75rem] lg:border lg:border-white/10 lg:bg-[#121922] lg:p-8 lg:shadow-xl"
      >
        {isSent ? (
          <div className="bg-lime-500/10 border border-lime-500/20 rounded-2xl p-6 text-center animate-in fade-in zoom-in duration-300">
            <h3 className="text-xl font-bold text-lime-400 mb-2">Message envoyé</h3>
            <p className="text-sm text-gray-400">Merci, votre demande a bien été transmise. Nous vous répondrons sous 24 à 48h.</p>
          </div>
        ) : (
          <>
            {/* A. Sélecteur de Sujet (Chips) */}
            <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">
              Ou envoyez un message
            </span>

            {/* Chips sujet */}
            <div className="w-full overflow-x-auto pb-3 flex gap-2 lg:flex-wrap lg:overflow-visible lg:pb-0">
              {([
                { id: 'bug' as Subject, label: 'Bug ou problème technique' },
                { id: 'order' as Subject, label: 'Question sur une commande' },
                { id: 'partnership' as Subject, label: 'Partenariat' },
                { id: 'other' as Subject, label: 'Autre' },
              ]).map((chip) => {
                const isActive = selectedSubject === chip.id
                return (
                  <button
                    key={chip.id}
                    aria-pressed={isActive}
                    type="button"
                    onClick={() => setSelectedSubject(chip.id)}
                    className={
                      isActive
                        ? 'whitespace-nowrap px-4 py-2 rounded-full bg-lime-400 text-[#0B0F15] font-bold text-sm transition shrink-0'
                        : 'whitespace-nowrap px-4 py-2 rounded-full border border-white/10 bg-[#1A1F26] text-gray-400 text-sm transition shrink-0'
                    }
                  >
                    {chip.label}
                  </button>
                )
              })}
            </div>

            {/* Inset grouped fields */}
            <div className="bg-[#1A1F26] rounded-2xl border border-white/5 overflow-hidden flex flex-col">
              <input type="hidden" name="subject" value={selectedSubject} />
              <Field name="email" className="px-4 py-3 border-b border-white/5">
                <FieldLabel className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">
                  Votre email
                </FieldLabel>
                <FieldControl
                  render={
                    <Input
                      variant="ghost"
                      className="bg-transparent border-0 shadow-none focus-visible:ring-0 px-0 text-base font-medium h-auto"
                    />
                  }
                  type="email"
                  required
                  placeholder="Pour vous recontacter..."
                />
                <FieldError className="mt-1 text-xs text-red-400" />
              </Field>
              <Field name="message" className="px-4 py-3">
                <FieldLabel className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block mb-1">
                  Votre message
                </FieldLabel>
                <FieldControl
                  render={
                    <TextArea
                      variant="ghost"
                      className="bg-transparent border-0 shadow-none focus-visible:ring-0 px-0 text-base font-medium resize-none min-h-0"
                      rows={4}
                    />
                  }
                  required
                  minLength={10}
                  placeholder="Décrivez votre demande en détail..."
                />
                <FieldError className="mt-1 text-xs text-red-400" />
              </Field>
            </div>

            {state.formError && (
              <p className="text-sm font-medium text-red-400" role="alert">
                {state.formError}
              </p>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={isPending}
              className="w-full bg-lime-400 text-[#0B0F15] font-black text-lg h-14 rounded-2xl active:scale-[0.98] transition-all shadow-[0_0_20px_rgba(132,204,22,0.15)] flex items-center justify-center disabled:opacity-60"
            >
              {isPending ? 'Envoi…' : 'Envoyer le message'}
            </button>
          </>
        )}
      </Form>
      </div>
    </div>
    </>
  )
}
