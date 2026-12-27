import type { ReactNode } from 'react'
import { Check, Info } from 'lucide-react'
import { getImageProps } from 'next/image'
import { sanitizeImageUrl } from '@/lib/image-url'
import { Link } from '@/i18n/navigation'

export function DemoCheckoutNotice({ confirmation = false }: { confirmation?: boolean }) {
  return (
    <aside className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-left" aria-label="Aucun paiement">
      <Info className="mt-0.5 size-4 shrink-0 text-lime-300" aria-hidden="true" />
      <div>
        <p className="text-sm font-bold text-white">Aucun paiement</p>
        <p className="mt-0.5 text-sm text-white/60">{confirmation
          ? 'Aucun paiement ne sera effectué. Aucune adresse, aucun e-mail et aucune carte ne sont nécessaires.'
          : 'Vous pouvez parcourir les étapes sans qu’aucun montant ne soit prélevé.'}</p>
      </div>
    </aside>
  )
}

export function DemoCheckoutSuccess({ slug, amount, coverImage, recordedInStudio = false, reward }: { slug: string; amount: string; coverImage?: string | null; recordedInStudio?: boolean; reward?: ReactNode }) {
  const cover = sanitizeImageUrl(coverImage)
  const desktopImage = cover?.startsWith('/') && !cover.startsWith('//')
    ? getImageProps({ src: cover, alt: '', width: 1040, height: 720, sizes: '(min-width: 64rem) 44vw, 1px' }).props
    : null
  return (
    <div data-mtc-checkout-success className="mx-auto max-w-md space-y-5 px-4 py-12 text-center">
      <div aria-hidden="true" className="mtc-checkout-success-visual">
        {desktopImage ? (
          <picture>
            <source media="(min-width: 64rem)" srcSet={desktopImage.srcSet ?? desktopImage.src} sizes={desktopImage.sizes} />
            <img src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=" alt="" decoding="async" />
          </picture>
        ) : null}
        <Check aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold text-lime-300">Aucun paiement</p>
      <h2 className="text-3xl font-black tracking-tight text-white">Parcours terminé</h2>
      <p className="text-base text-white/70">Aucun paiement de {amount} € n’a été effectué. Aucun e-mail n’a été envoyé et aucun avantage n’a été activé.</p>
      {reward}
      {recordedInStudio && <p data-lisiaro-pilot-recorded className="text-sm text-white/70">Cet essai apparaît dans le suivi local du projet dans Studio.</p>}
      <Link href={`/projects/${slug}`} className="inline-flex min-h-11 items-center justify-center rounded-full bg-lime-400 px-5 py-2 font-bold text-black">Retour au projet</Link>
      <p className="text-sm text-white/60">Les nouvelles du terrain et les espèces liées restent accessibles depuis la fiche du projet.</p>
    </div>
  )
}
