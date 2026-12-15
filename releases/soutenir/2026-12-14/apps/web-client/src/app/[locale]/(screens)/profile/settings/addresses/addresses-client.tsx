'use client'

import { IllustratedEmptyState, illustratedEmptyCopy, emptyActionClass } from '@/components/lisiaro/illustrated-empty-state'
import {
  Field,
  FieldControl,
  FieldError,
  FieldLabel,
  Input,
} from '@make-the-change/core/ui'
import { useLocale } from 'next-intl'
import { Info, LockKeyhole, Pencil, Plus, Trash2 } from 'lucide-react'
import { useEffect, useRef, useState, useTransition, type FormEvent } from 'react'
import type { MockUserAddress } from '@/lib/mock/mock-addresses'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { BottomActionBar } from '@/app/[locale]/_components/bottom-action-bar'
import { CHECKOUT_COUNTRIES } from '@/lib/checkout-countries'
import {
  addAddressAction,
  removeAddressAction,
  setDefaultAddressAction,
  updateAddressAction,
} from './address-actions'
import { AddressLine } from './address-line'
import { SettingsWorkspace, settingsLabels } from '../settings-navigation'
import './addresses.css'

type Props = { addresses: MockUserAddress[] }

type AddressForm = { street: string; postalCode: string; city: string; country: string }
type Mode =
  | { type: 'list' }
  | { type: 'add' }
  | { type: 'edit'; address: MockUserAddress }

const EMPTY_FORM: AddressForm = { street: '', postalCode: '', city: '', country: 'BE' }

const addressCopy = {
  fr: {
    demo: 'Mode démo', demoNote: 'Les adresses d’essai restent dans ce navigateur.',
    empty: 'Essaie le formulaire avec une adresse fictive.',
    formHint: 'Utilise uniquement une adresse fictive.',
    add: 'Nouvelle adresse', edit: 'Modifier l’adresse',
    country: 'Pays', street: 'Rue et numéro', postcode: 'Code postal', city: 'Ville',
    saving: 'Enregistrement…', save: 'Enregistrer', cancel: 'Annuler',
    setDefault: 'Définir par défaut', confirm: 'Confirmer', remove: 'Supprimer l’adresse',
  },
  en: {
    demo: 'Demo mode', demoNote: 'Demo addresses stay in this browser.',
    empty: 'Add a fictional address to try the form.',
    formHint: 'Use a fictional address only.',
    add: 'New address', edit: 'Edit address',
    country: 'Country', street: 'Street and house number', postcode: 'Postcode', city: 'City',
    saving: 'Saving…', save: 'Save', cancel: 'Cancel',
    setDefault: 'Set as default', confirm: 'Confirm', remove: 'Delete address',
  },
  nl: {
    demo: 'Demomodus', demoNote: 'Testadressen blijven in deze browser.',
    empty: 'Probeer het formulier met een fictief adres.',
    formHint: 'Gebruik alleen een fictief adres.',
    add: 'Nieuw adres', edit: 'Adres bewerken',
    country: 'Land', street: 'Straat en huisnummer', postcode: 'Postcode', city: 'Plaats',
    saving: 'Opslaan…', save: 'Opslaan', cancel: 'Annuleren',
    setDefault: 'Als standaard instellen', confirm: 'Bevestigen', remove: 'Adres verwijderen',
  },
} as const

type AddressCopy = (typeof addressCopy)[keyof typeof addressCopy]

function AddressFields({
  form,
  onChange,
  copy,
  locale,
}: {
  form: AddressForm
  onChange: (f: AddressForm) => void
  copy: AddressCopy
  locale: string
}) {
  const regions = new Intl.DisplayNames(locale, { type: 'region' })
  return (
    <div className="lz-address-fields space-y-4 px-4 pt-4">
      <div className="space-y-1.5">
        <label htmlFor="lz-address-country" className="block text-xs font-bold text-white/55">{copy.country}</label>
        <select
          id="lz-address-country"
          name="country"
          autoComplete="off"
          value={form.country}
          onChange={(event) => onChange({ ...form, country: event.target.value })}
          className="lz-address-country h-13 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-base text-white"
        >
          {CHECKOUT_COUNTRIES.map(({ code, label }) => (
            <option key={code} value={code}>{regions.of(code) ?? label}</option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="lz-address-street" className="block text-xs font-bold text-white/55">{copy.street}</label>
        <input
          id="lz-address-street"
          value={form.street}
          name="street"
          autoComplete="off"
          required
          maxLength={140}
          className="h-13 rounded-xl border border-white/10 bg-white/[0.04] px-4 text-base text-white placeholder:text-white/25 w-full"
          onChange={(event) => onChange({ ...form, street: event.target.value })}
        />
      </div>

      <div className="lz-address-fields-pair flex gap-3">
        <Field name="postalCode" className="w-[38%]">
          <FieldLabel className="block text-xs font-bold text-white/55 mb-1.5">
            {copy.postcode}
          </FieldLabel>
          <FieldControl
            render={<Input variant="ghost" size="lg" />}
            value={form.postalCode}
            onChange={(e) => onChange({ ...form, postalCode: (e.target as HTMLInputElement).value })}
            autoComplete="off"
            required
            maxLength={16}
          />
          <FieldError className="mt-1 text-xs text-red-400" />
        </Field>
        <Field name="city" className="flex-1">
          <FieldLabel className="block text-xs font-bold text-white/55 mb-1.5">
            {copy.city}
          </FieldLabel>
          <FieldControl
            render={<Input variant="ghost" size="lg" />}
            value={form.city}
            onChange={(e) => onChange({ ...form, city: (e.target as HTMLInputElement).value })}
            autoComplete="off"
            required
            maxLength={100}
          />
          <FieldError className="mt-1 text-xs text-red-400" />
        </Field>
      </div>
    </div>
  )
}

export function AddressesClient({ addresses }: Props) {
  const [, startTransition] = useTransition()
  const [mode, setMode] = useState<Mode>({ type: 'list' })
  const locale = useLocale()
  const emptyCopy = illustratedEmptyCopy(locale)
  const copy = addressCopy[locale === 'en' || locale === 'nl' ? locale : 'fr']
  const [form, setForm] = useState<AddressForm>(EMPTY_FORM)
  const [pendingId, setPendingId] = useState<string | null>(null)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const addressPane = useRef<HTMLDivElement>(null)
  const returnTarget = useRef<string | null>(null)
  const formIntro = useRef<HTMLParagraphElement>(null)
  const isFormMode = mode.type === 'add' || mode.type === 'edit'
  const canSave = Boolean(form.street.trim() && form.postalCode.trim() && form.city.trim())

  const modalTitle =
    mode.type === 'edit' ? copy.edit :
    mode.type === 'add' ? copy.add :
    settingsLabels(locale).addresses

  useEffect(() => {
    if (isFormMode) {
      const intro = formIntro.current
      if (intro?.getClientRects().length) intro.focus()
      return
    }
    if (returnTarget.current === null) return
    const id = returnTarget.current
    returnTarget.current = null
    const candidates = addressPane.current?.querySelectorAll<HTMLButtonElement>("[data-lz-address-opener]")
    if (!candidates) return
    Array.from(candidates).find(button => button.dataset.lzAddressOpener === id && button.getClientRects().length)?.focus({ preventScroll: true })
  }, [isFormMode])

  function openAdd() {
    returnTarget.current = "add"
    setForm(EMPTY_FORM)
    setFormError(null)
    setMode({ type: 'add' })
  }

  function openEdit(address: MockUserAddress) {
    returnTarget.current = address.id
    setForm({ street: address.street, postalCode: address.postalCode, city: address.city, country: address.country })
    setFormError(null)
    setConfirmDeleteId(null)
    setMode({ type: 'edit', address })
  }

  function closeForm() {
    setMode({ type: 'list' })
    setFormError(null)
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!canSave || isSaving) return
    setIsSaving(true)
    setFormError(null)
    const cleanedForm = { ...form, street: form.street.trim(), postalCode: form.postalCode.trim(), city: form.city.trim() }

    startTransition(async () => {
      try {
        const result = mode.type === 'add'
          ? await addAddressAction(cleanedForm)
          : await updateAddressAction((mode as { type: 'edit'; address: MockUserAddress }).address.id, cleanedForm)

        if (!result.ok) {
          setFormError(mode.type === 'add'
            ? "L'adresse n'a pas pu être sauvegardée. Reconnecte-toi et réessaie."
            : "L'adresse n'a pas pu être modifiée. Reconnecte-toi et réessaie.")
          setIsSaving(false)
          return
        }
        setMode({ type: 'list' })
      } catch {
        setFormError('Une erreur est survenue. Vérifie ta connexion et réessaie.')
      } finally {
        setIsSaving(false)
      }
    })
  }

  function handleRemove(id: string) {
    if (confirmDeleteId !== id) { setConfirmDeleteId(id); return }
    setConfirmDeleteId(null)
    setPendingId(id)
    setActionError(null)
    startTransition(async () => {
      const result = await removeAddressAction(id)
      if (!result.ok) setActionError('La suppression a échoué. Reconnecte-toi et réessaie.')
      setPendingId(null)
    })
  }

  function handleSetDefault(id: string) {
    setPendingId(id)
    setActionError(null)
    startTransition(async () => {
      const result = await setDefaultAddressAction(id)
      if (!result.ok) setActionError('La modification a échoué. Reconnecte-toi et réessaie.')
      setPendingId(null)
    })
  }

  return (
    <FullScreenSlideModal
      title={modalTitle}
      accessibleLabel={modalTitle}
      fallbackHref="/profile/settings"
      headerMode="back"
      desktopSection="profile"
      desktopCanonical
      desktopSettingsTrail
      desktopBreadcrumbTitle={settingsLabels(locale).addresses}
      consumeClose={isFormMode ? () => { closeForm(); return true } : undefined}
      preferFallbackHref
      className="lz-address-modal bg-[#0B0F15]"
      contentClassName={`overflow-y-auto overscroll-contain ${isFormMode ? 'pb-36 lg:pb-10' : 'pb-8'}`}
    >
      <SettingsWorkspace current="addresses"><div ref={addressPane} className="lz-address-pane mx-auto max-w-3xl lg:pt-8">
      <header className="lz-address-heading">
        <div>
          <p className="lz-settings-eyebrow">{settingsLabels(locale).title}</p>
          <h1>{modalTitle}</h1>
          <p>{isFormMode ? copy.formHint : copy.demoNote}</p>
        </div>
        {!isFormMode && addresses.length > 0 && (
          <button type="button" className="lz-address-primary" onClick={openAdd} data-lz-address-opener="add">
            <Plus size={17} aria-hidden /> {emptyCopy.addAddress}
          </button>
        )}
      </header>
      {/* Mode liste */}
      {mode.type === 'list' && (
        <div className="px-4">
          {actionError && (
            <p role="alert" className="mt-4 rounded-xl bg-red-500/10 px-4 py-3 text-xs font-medium text-red-400">
              {actionError}
            </p>
          )}

          {addresses.length === 0 && !actionError && (
            <div className="lz-address-hero">
              <p className="lz-address-trial-kicker">{copy.demo}</p>
              <IllustratedEmptyState art="projets" title={emptyCopy.address} description={copy.empty} compact>
                <button type="button" className={emptyActionClass} onClick={openAdd} data-lz-address-opener="add">
                  <Plus size={18} aria-hidden="true" /><span>{emptyCopy.addAddress}</span>
                </button>
                <p className="lz-address-trial-caption"><Info size={15} aria-hidden /> <span>{copy.demoNote}</span></p>
              </IllustratedEmptyState>
            </div>
          )}
          {addresses.length === 0 && actionError && (
            <button type="button" className={emptyActionClass} onClick={openAdd} data-lz-address-opener="add">{emptyCopy.addAddress}</button>
          )}

          {addresses.length > 0 && <ul className="lz-address-list mt-4 space-y-3">
            {addresses.map((address) => {
              const rowPending = pendingId === address.id
              const isConfirmingDelete = confirmDeleteId === address.id

              return (
                <li key={address.id} className="lz-address-card rounded-2xl border border-white/8 bg-white/[0.03] p-4">
                  <AddressLine address={address} showIcon />

                  <div className="lz-address-card-actions mt-3 flex items-center gap-3">
                    {!address.isDefault && (
                      <button
                        type="button"
                        onClick={() => handleSetDefault(address.id)}
                        disabled={rowPending}
                        className="text-xs font-semibold text-white/50 hover:text-white/80 disabled:opacity-40"
                      >
                        {copy.setDefault}
                      </button>
                    )}

                    <div className="ml-auto flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(address)}
                        data-lz-address-opener={address.id}
                        disabled={rowPending}
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 transition hover:bg-white/10 active:scale-95 disabled:opacity-40"
                        aria-label={`${copy.edit} : ${address.street}`}
                      >
                        <Pencil className="h-3.5 w-3.5 text-white/50" aria-hidden="true" />
                      </button>

                      {isConfirmingDelete ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-lg border border-white/10 px-3 py-1.5 text-xs font-semibold text-white/60 active:bg-white/5"
                          >
                            {copy.cancel}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemove(address.id)}
                            disabled={rowPending}
                            className="rounded-lg border border-red-500/30 bg-red-500/15 px-3 py-1.5 text-xs font-bold text-red-400 active:bg-red-500/25 disabled:opacity-40"
                          >
                            {copy.confirm}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleRemove(address.id)}
                          disabled={rowPending}
                          className="flex h-8 w-8 items-center justify-center rounded-full bg-white/5 transition active:bg-red-500/20 disabled:opacity-40"
                          aria-label={`${copy.remove} : ${address.street}`}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-400/70" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>}

          {addresses.length > 0 && <button
            type="button"
            onClick={openAdd} data-lz-address-opener="add"
            className="lz-address-add-mobile mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-white/20 py-4 text-sm font-semibold text-white/50 transition active:bg-white/5"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {emptyCopy.addAddress}
          </button>}
        </div>
      )}

      {/* Mode formulaire */}
      {isFormMode && (
        <form className="lz-address-editor" id="lz-address-editor" autoComplete="off" onSubmit={handleSave}>
          <p ref={formIntro} tabIndex={-1} className="lz-address-form-help"><Info size={16} aria-hidden /> <span>{copy.formHint}</span></p>
          <AddressFields form={form} onChange={setForm} copy={copy} locale={locale} />
          {formError && (
            <p role="alert" className="mt-3 px-4 text-xs text-red-400/80">{formError}</p>
          )}
        </form>
      )}

      <p className="lz-address-note">
        <LockKeyhole size={15} aria-hidden /> {copy.demoNote}
      </p>

      {/* Actions du formulaire. */}
      {isFormMode && (
        <div className="lz-address-form-actions fixed inset-x-0 bottom-0 z-50 flex flex-col lg:static lg:mt-4">
          <div className="h-8 w-full bg-gradient-to-t from-[#0B0F15] to-transparent pointer-events-none lg:hidden" />
          <BottomActionBar className="lg:flex lg:flex-wrap lg:gap-3 lg:border-0 lg:bg-transparent lg:backdrop-blur-none">
            <button
              type="submit"
              form="lz-address-editor"
              disabled={!canSave || isSaving}
              className={`lz-address-save flex h-14 w-full items-center justify-center rounded-2xl text-[15px] font-black lg:w-auto lg:px-7 transition-all active:scale-[0.98] disabled:cursor-not-allowed ${
                canSave && !isSaving
                  ? 'bg-lime-300 text-[#0B0F15] shadow-[0_0_20px_rgba(163,230,53,0.15)]'
                  : 'bg-white/5 text-white/30'
              }`}
            >
              {isSaving ? copy.saving : copy.save}
            </button>
            <button
              type="button"
              onClick={closeForm}
              className="lz-address-cancel mt-2 h-11 w-full text-sm font-semibold text-white/40 active:text-white/60 lg:mt-0 lg:h-14 lg:w-auto lg:px-5"
            >
              {copy.cancel}
            </button>
          </BottomActionBar>
        </div>
      )}
      </div></SettingsWorkspace>
    </FullScreenSlideModal>
  )
}
