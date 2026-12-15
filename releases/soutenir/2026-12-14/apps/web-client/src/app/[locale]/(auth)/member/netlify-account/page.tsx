import { notFound, redirect } from 'next/navigation'
import { NetlifySignOut } from '@/components/lisiaro/netlify-account-ui'
import { getNetlifyMember, isNetlifyMemberOwner, netlifyAccountEnabledForRequest } from '@/lib/lisiaro/netlify-account'

export const dynamic = 'force-dynamic'

const copy = {
  fr: ['Mon compte', 'Adresse e-mail confirmée', 'Tes données d’essai ne sont pas rattachées à ce compte.', 'Retour aux projets'],
  en: ['My account', 'Email address confirmed', 'Your trial data is not linked to this account.', 'Back to projects'],
  nl: ['Mijn account', 'E-mailadres bevestigd', 'Je proefgegevens zijn niet aan dit account gekoppeld.', 'Terug naar projecten'],
} as const

export default async function NetlifyMemberPage({ params }: { params: Promise<{ locale: string }> }) {
  if (!(await netlifyAccountEnabledForRequest())) notFound()
  const { locale: raw } = await params
  const locale = raw === 'en' || raw === 'nl' ? raw : 'fr'
  const member = await getNetlifyMember()
  if (!member) redirect('/' + locale + '/login')
  const t = copy[locale]
  const owner = await isNetlifyMemberOwner()
  return <section data-mtc-auth-card data-lisiaro-netlify-account="profile" className="grid gap-4 rounded-2xl border border-border bg-card p-5 text-foreground sm:p-8">
    <div className="flex items-center gap-4">
      {owner ? (
        <img
          src="https://bartoszkrynski.vercel.app/media/bartek-accueil-portrait.webp"
          alt=""
          width={64}
          height={64}
          referrerPolicy="no-referrer"
          className="size-16 shrink-0 rounded-full object-cover object-[50%_42%]"
        />
      ) : <span aria-hidden="true" className="flex size-14 shrink-0 items-center justify-center rounded-full bg-muted text-xl font-bold">{member.email.slice(0, 1).toUpperCase()}</span>}
      <div className="min-w-0">
        <h1 className="text-3xl font-bold">{t[0]}</h1>
        {owner && <p className="mt-1 text-sm font-medium text-muted-foreground">Bartosz Krynski</p>}
      </div>
    </div>
    <p className="break-all"><strong>{t[1]}</strong><br />{member.email}</p>
    <p className="text-sm text-muted-foreground">{t[2]}</p>
    <NetlifySignOut locale={locale} />
    <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={'/' + locale + '/projects'}>{t[3]}</a>
  </section>
}
