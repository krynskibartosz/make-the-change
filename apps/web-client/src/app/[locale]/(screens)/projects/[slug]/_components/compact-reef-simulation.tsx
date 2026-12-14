'use client'

import { useEffect, useRef, useState, type FormEvent, type RefObject } from 'react'
import { useLocale } from 'next-intl'
import { ArrowRight, Info } from 'lucide-react'
import { useStripeSandboxCheckout } from '@/lib/lisiaro/stripe-sandbox-client'
import { verifySupportWindow } from '@/app/[locale]/(screens)/projects/_actions/verify-support-window'
import { parseReefSimulationAmount, REEF_SIMULATION_PRESETS } from '../_utils/reef-simulation-amount'
import styles from './compact-reef-simulation.module.css'

const copy = {
  fr: {
    simulation: 'Simulation', place: 'Île de Cilik · Karimunjawa',
    title: 'Simuler un soutien', intro: 'Choisissez une suggestion ou saisissez un autre montant.',
    field: 'Montant à simuler, en euros', placeholder: 'Saisir un montant',
    range: 'De 1 à 10 000 €, sans centimes.', suggestions: 'Montants proposés',
    illustration: 'Schéma de principe · Supports et fragments',
    uses: 'Ce qu’un soutien pourrait financer',
    example: 'Préparation des supports, pose et suivi des fragments.',
    uncertainty: 'Aucun nombre de coraux restaurés n’est garanti.',
    noPayment: 'Aucun paiement.', noDetails: 'Ni carte ni e-mail demandé pour cet essai.',
    submit: 'Simuler le soutien', pending: 'Vérification en cours…',
    done: 'Simulation terminée', amount: 'Montant simulé :',
    notCharged: 'Aucun montant n’a été prélevé.',
    follow: 'Les nouvelles du terrain restent accessibles depuis la fiche du projet.',
    back: 'Revenir au projet',
    blank: 'Saisissez un montant ou choisissez une suggestion.',
    format: 'Saisissez un montant en euros entiers, sans virgule ni centimes.',
    outOfRange: 'Saisissez un montant de 1 à 10 000 €.',
    closed: 'Ce projet n’accepte plus de soutiens. Aucun montant n’a été prélevé.',
    unavailable: 'L’essai n’a pas pu être terminé. Votre montant est conservé. Réessayez.',
  },
  en: {
    simulation: 'Simulation', place: 'Cilik Island · Karimunjawa',
    title: 'Simulate a contribution', intro: 'Choose a suggested amount or enter your own.',
    field: 'Amount to simulate, in euros', placeholder: 'Enter an amount',
    range: 'From €1 to €10,000, in whole euros.', suggestions: 'Suggested amounts',
    illustration: 'Illustration · Supports and fragments',
    uses: 'What a contribution could fund',
    example: 'Preparing supports, attaching coral fragments and monitoring them.',
    uncertainty: 'No number of restored corals is guaranteed.',
    noPayment: 'No payment.', noDetails: 'No card or email is needed for this trial.',
    submit: 'Simulate the contribution', pending: 'Checking…',
    done: 'Simulation complete', amount: 'Simulated amount:',
    notCharged: 'No payment was taken.',
    follow: 'Field updates are still available on the project page.',
    back: 'Back to project',
    blank: 'Enter an amount or choose a suggestion.',
    format: 'Enter an amount in whole euros, without cents.',
    outOfRange: 'Enter an amount from €1 to €10,000.',
    closed: 'This project is no longer accepting support. No payment was taken.',
    unavailable: 'We couldn’t complete the trial. Your amount is still here. Try again.',
  },
  nl: {
    simulation: 'Simulatie', place: 'Eiland Cilik · Karimunjawa',
    title: 'Simuleer een bijdrage', intro: 'Kies een voorgesteld bedrag of vul zelf een bedrag in.',
    field: 'Te simuleren bedrag, in euro', placeholder: 'Vul een bedrag in',
    range: 'Van € 1 tot € 10.000, in hele euro’s.', suggestions: 'Voorgestelde bedragen',
    illustration: 'Schematische weergave · Dragers en fragmenten',
    uses: 'Waarvoor een bijdrage gebruikt kan worden',
    example: 'Dragers voorbereiden, koraalfragmenten vastmaken en opvolgen.',
    uncertainty: 'Er wordt geen aantal herstelde koralen gegarandeerd.',
    noPayment: 'Geen betaling.', noDetails: 'Voor deze proef heb je geen kaart of e-mailadres nodig.',
    submit: 'Simuleer de bijdrage', pending: 'Controleren…',
    done: 'Simulatie voltooid', amount: 'Gesimuleerd bedrag:',
    notCharged: 'Er is niets afgeschreven.',
    follow: 'Nieuws uit het veld blijft beschikbaar op de projectfiche.',
    back: 'Terug naar het project',
    blank: 'Vul een bedrag in of kies een suggestie.',
    format: 'Vul een bedrag in hele euro’s in, zonder centen.',
    outOfRange: 'Vul een bedrag in van € 1 tot € 10.000.',
    closed: 'Dit project ontvangt geen nieuwe steun meer. Er is niets afgeschreven.',
    unavailable: 'De proef kon niet worden afgerond. Je bedrag blijft ingevuld. Probeer opnieuw.',
  },
} as const

export function CompactReefSimulation({ slug, projectName, initialAmount, headingRef, onClose }: {
  slug: string
  projectName: string
  initialAmount?: number
  headingRef: RefObject<HTMLHeadingElement | null>
  onClose: () => void
}) {
  const requestedLocale = useLocale()
  const locale = requestedLocale === 'en' || requestedLocale === 'nl' ? requestedLocale : 'fr'
  const t = copy[locale]
  const stripe = useStripeSandboxCheckout()
  const money = new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
  const [draft, setDraft] = useState(() => (
    initialAmount !== undefined && parseReefSimulationAmount(String(initialAmount)).ok ? String(initialAmount) : ''
  ))
  const [confirmed, setConfirmed] = useState<number | null>(null)
  const [fieldError, setFieldError] = useState('')
  const [status, setStatus] = useState<'editing' | 'pending' | 'closed' | 'unavailable'>('editing')
  const inputRef = useRef<HTMLInputElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const resultButtonRef = useRef<HTMLButtonElement>(null)
  const alertRef = useRef<HTMLParagraphElement>(null)
  const inFlight = useRef(false)
  const mounted = useRef(false)
  const selected = parseReefSimulationAmount(draft)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  // The surrounding route dialog restores the opener and its chapter on close.
  // We own focus only within the visible response.
  useEffect(() => {
    if (confirmed === null) return
    const frame = requestAnimationFrame(() => {
      if (contentRef.current) contentRef.current.scrollTop = 0
      headingRef.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
  }, [confirmed, headingRef])

  useEffect(() => {
    if (status === 'closed') resultButtonRef.current?.focus()
    if (status === 'unavailable' || (stripe.enabled && stripe.error)) alertRef.current?.focus()
  }, [status, stripe.enabled, stripe.error])

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (inFlight.current || stripe.pending || status === 'closed' || confirmed !== null) return
    if (!selected.ok) {
      setFieldError(t[selected.error])
      inputRef.current?.focus()
      return
    }
    inFlight.current = true
    setStatus('pending')
    try {
      if (stripe.enabled) {
        await stripe.open({ kind: 'reef', slug, amountCents: selected.value * 100 })
        if (mounted.current) setStatus('editing')
        return
      }
      // Read-only server action: check the project is still open. The public
      // simulation deliberately never calls either Studio recording action.
      const supportState = await verifySupportWindow(slug)
      if (!mounted.current) return
      if (supportState === 'open') {
        setConfirmed(selected.value)
        setStatus('editing')
      } else setStatus(supportState)
    } catch {
      if (mounted.current) setStatus('unavailable')
    } finally {
      inFlight.current = false
    }
  }

  const choose = (value: string) => {
    if (inFlight.current) return
    setDraft(value)
    setFieldError('')
    if (status === 'unavailable') setStatus('editing')
  }

  const done = confirmed !== null
  const closed = status === 'closed'
  const pending = status === 'pending' || stripe.pending

  return (
    <form data-lz-compact-reef-simulation="" data-mtc-checkout="contribute" data-mtc-checkout-demo=""
      data-mtc-checkout-stage={done ? 'success' : 'impact'} className={styles.frame} onSubmit={submit} noValidate>
      <header className={styles.header}>
        <span className={styles.tag}>{t.simulation}</span><span className={styles.project}>{projectName} · {t.place}</span>
      </header>
      <div className={styles.content} ref={contentRef}>
        <h2 tabIndex={-1} ref={headingRef}>{done ? t.done : t.title}</h2>
        {done ? <>
          <p className={styles.outcome}>{t.amount} <strong>{money.format(confirmed)}</strong>. {t.notCharged}</p>
          <p className={styles.outcome}>{t.follow}</p>
        </> : <>
          <p className={styles.intro}>{t.intro}</p>
          <div className={styles.grid}>
            <fieldset className={styles.amount} disabled={pending || closed}>
              <legend className="sr-only">{t.field}</legend>
              <label htmlFor="reef-simulation-amount">{t.field}</label>
              <div className={styles.field}>
                <input type="text" id="reef-simulation-amount" ref={inputRef} value={draft} inputMode="numeric"
                  autoComplete="off" aria-invalid={fieldError ? true : undefined}
                  aria-describedby={fieldError ? 'reef-simulation-range reef-simulation-field-error' : 'reef-simulation-range'}
                  placeholder={t.placeholder} onChange={event => choose(event.target.value)} />
                <span aria-hidden="true">€</span>
              </div>
              <p id="reef-simulation-range" className={styles.hint}>{t.range}</p>
              {fieldError && <p id="reef-simulation-field-error" role="alert" className={styles.error}>{fieldError}</p>}
              <div role="group" aria-label={t.suggestions} className={styles.suggestions}>
                {REEF_SIMULATION_PRESETS.map(value => (
                  <button key={value} type="button" aria-pressed={selected.ok && selected.value === value}
                    onClick={() => choose(String(value))}>{money.format(value)}</button>
                ))}
              </div>
            </fieldset>
            <aside className={styles.purpose} aria-label={t.uses}>
              <img src="/images/lisiaro/carnet-v1/schema-480.webp" alt="" width={480} height={192} decoding="async" />
              <div>
                <p className={styles.label}>{t.illustration}</p>
                <strong>{t.uses}</strong>
                <p>{t.example} <strong>{t.uncertainty}</strong></p>
              </div>
            </aside>
          </div>
          {(closed || status === 'unavailable' || (stripe.enabled && stripe.error)) && (
            <p ref={alertRef} className={styles.error} role="alert" tabIndex={-1}>
              {closed ? t.closed : (stripe.enabled ? stripe.error : null) || t.unavailable}
            </p>
          )}
        </>}
      </div>
      <footer className={styles.footer}>
        {!done && !closed && <p className={styles.notice} id="reef-simulation-notice"><Info size={17} aria-hidden="true" />
          {stripe.enabled ? <span>{stripe.notice}</span> : <span><strong>{t.noPayment}</strong><small>{t.noDetails}</small></span>}
        </p>}
        {done || closed ? (
          <button type="button" className={styles.primary} ref={resultButtonRef} onClick={onClose}>
            {t.back}<ArrowRight size={16} aria-hidden="true" />
          </button>
        ) : (
          <button type="submit" className={styles.primary} disabled={pending} aria-describedby="reef-simulation-notice">
            {pending ? t.pending : stripe.enabled ? stripe.label : t.submit}<ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
      </footer>
    </form>
  )
}
