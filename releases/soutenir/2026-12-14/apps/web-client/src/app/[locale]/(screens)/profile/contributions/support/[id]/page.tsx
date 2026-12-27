import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { Screen } from '@/app/[locale]/(screens)/_components/screen'
import { getUser } from '@/app/[locale]/(auth)/_features/auth-guards'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getMockSupports } from '@/lib/mock/mock-member-data'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import { projectDiscoveryImage, projectHeroMedia } from '@/lib/media/project-media-roles'
import { supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'
import { getSupportPilotProfile } from '@/lib/support-pilot/session'
import { createClient } from '@/lib/supabase/server'
import { historyProjectThumbnail } from '../../_features/history-thumbnail-source'
import { SupportDetailMedia } from '../../_features/support-detail-media'

export const metadata: Metadata = {
  title: 'Lisiaro',
  robots: { index: false, follow: false },
}

const COPY = {
  fr: {
    back: 'Retour à l’historique', heading:'Détail du soutien', sample: 'Exemple', demo: 'Aucun versement ni reçu réel.',
    project: 'Voir le projet', unnamed:'Projet non renseigné', updates:'Suivi de terrain',
    noNews:'Aucune nouvelle de terrain affichée dans cette fiche.', sampleFacts:'Repères de l’exemple', facts:'Données du soutien',
    sampleAmount:'Montant illustratif', amount:'Montant enregistré', credits:'Crédits Impact affichés',
    sampleDate:'Date et heure de l’exemple', date:'Date d’enregistrement', unknown:'Non renseigné',
    status:'État du soutien', unknownStatus:'Le statut du versement n’est pas confirmé dans cette fiche.',
    artwork:'Illustration éditoriale', mediaEmpty:'Aucun visuel disponible.',
    unavailable:'Détail indisponible', noAccess:'Cette fiche ne peut pas être consultée. Retourne à l’historique pour voir les entrées disponibles.',
  },
  en: {
    back:'Back to history', heading:'Support details', sample:'Example', demo:'No actual payment or receipt.',
    project:'View the project', unnamed:'Project not specified', updates:'Field updates',
    noNews:'No field updates are shown on this page.', sampleFacts:'Example details', facts:'Support information',
    sampleAmount:'Example amount', amount:'Recorded amount', credits:'Impact Credits shown',
    sampleDate:'Example date and time', date:'Date recorded', unknown:'Not provided',
    status:'Support status', unknownStatus:'This page does not confirm the payment status.',
    artwork:'Editorial illustration', mediaEmpty:'No image available.',
    unavailable:'Details unavailable', noAccess:'This page is unavailable. Go back to your history to see the available entries.',
  },
  nl: {
    back:'Terug naar het overzicht', heading:'Details van de steun', sample:'Voorbeeld', demo:'Geen echte betaling of betalingsbewijs.',
    project:'Bekijk het project', unnamed:'Project niet vermeld', updates:'Nieuws van het terrein',
    noNews:'Op deze pagina staat geen nieuws van het terrein.', sampleFacts:'Gegevens van het voorbeeld', facts:'Gegevens van de steun',
    sampleAmount:'Voorbeeldbedrag', amount:'Geregistreerd bedrag', credits:'Weergegeven impactcredits',
    sampleDate:'Datum en tijd van het voorbeeld', date:'Datum van registratie', unknown:'Niet vermeld',
    status:'Status van de steun', unknownStatus:'Deze pagina bevestigt de betaalstatus niet.',
    artwork:'Redactionele illustratie', mediaEmpty:'Geen afbeelding beschikbaar.',
    unavailable:'Details niet beschikbaar', noAccess:'Deze pagina is niet beschikbaar. Ga terug naar het overzicht om de beschikbare activiteiten te bekijken.',
  },
} as const

type Project = {name_default:string|null; slug:string|null; cover_image_url?:string|null; hero_image_url?:string|null}
type RecordShape = {id:string; amount_eur_equivalent:unknown; amount_points:unknown; created_at:string|null; project:Project | Project[] | null}

async function supportRecord(id:string):Promise<{record:RecordShape; demo:boolean} | null> {
  if (process.env.MTC_APP_SURFACE !== 'support') return null
  if (isMockDataSource) {
    const [verified, trial] = await Promise.all([
      supportVerifiedAccountEnabled ? getSupportPilotProfile() : null, getMockViewerSession(),
    ])
    if (verified || !trial) return null
    const record = getMockSupports(trial.viewerId).find(entry => entry.id === id)
    return record ? {record, demo:true} : null
  }
  if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)) return null
  const user = await getUser()
  if (!user) return null
  const {data, error} = await (await createClient()).from('investments')
    .select('id, amount_eur_equivalent, amount_points, created_at, project:public_projects!project_id(name_default,slug,hero_image_url)')
    .eq('user_id', user.id).eq('id', id).maybeSingle()
  return !error && data ? {record:data, demo:false} : null
}

function amountNumber(value: unknown):number | null {
  if (typeof value !== 'number' && (typeof value !== 'string' || value.trim() === '')) return null
  const result = Number(value)
  return Number.isFinite(result) ? result : null
}

export default async function SupportDetailPage({params}: {params:Promise<{id:string}>}) {
  const [{id}, locale] = await Promise.all([params, getLocale()])
  const lang = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const t = COPY[lang]
  const detail = await supportRecord(id)
  const record = detail?.record
  const demo = detail?.demo ?? false
  const project = Array.isArray(record?.project) ? record.project[0] : record?.project
  const slug = project?.slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(project.slug) ? project.slug : null
  const title = project?.name_default || t.unnamed
  const original = historyProjectThumbnail(slug && project ? {slug, cover_image_url:project.cover_image_url ?? project.hero_image_url} : null)
  const image = demo && slug ? projectDiscoveryImage(slug, original, true) : original
  const note = demo && slug && image && image !== original ? projectHeroMedia(slug, image, [], lang, true).notes[image] : null
  const amount = amountNumber(record?.amount_eur_equivalent)
  const credits = amountNumber(record?.amount_points)
  const time = record?.created_at && Number.isFinite(Date.parse(record.created_at)) ? record.created_at : null
  const formatCurrency = new Intl.NumberFormat(lang,{style:'currency',currency:'EUR',maximumFractionDigits:2})
  const formatNumber = new Intl.NumberFormat(lang)
  const formatTime = new Intl.DateTimeFormat(lang,{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Brussels'})
  return <Screen desktopSection="profile"
    desktopBreadcrumb={{title:detail ? t.heading : t.unavailable, fallbackHref:'/profile/contributions'}}
    className="!bg-background text-foreground">
    <main data-lisiaro-support-detail={detail ? (demo?'example':'record'):'unavailable'} className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 lg:py-12">
      <Link href="/profile/contributions" prefetch={false} className="mb-4 inline-flex min-h-11 items-center gap-2 font-semibold underline underline-offset-4">
        <span aria-hidden="true">←</span> {t.back}
      </Link>
      {detail ? <article aria-labelledby="support-detail-title" className="rounded-2xl border border-border bg-card p-4 sm:p-6 lg:p-9">
        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,.95fr)]">
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-wider uppercase text-muted-foreground">{t.heading}</p>
            <h1 id="support-detail-title" className="mt-2 break-words text-3xl leading-tight font-serif sm:text-5xl">{title}</h1>
            {demo && <p className="mt-4 rounded-md border-s-2 border-border bg-muted px-3 py-2 text-sm text-foreground">
              <strong className="me-2">{t.sample}</strong>{t.demo}
            </p>}
            {slug && <Link href={`/projects/${slug}`} prefetch={false}
              className="mt-4 inline-flex min-h-11 max-w-full items-center gap-3 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">
              {t.project} <span aria-hidden="true">→</span>
            </Link>}
            <section aria-labelledby="support-detail-updates" className="mt-5 border-t border-border pt-4">
              <h2 id="support-detail-updates" className="text-xl font-serif">{t.updates}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{t.noNews}</p>
            </section>
          </div>
          <SupportDetailMedia src={image} alt={note?.alt ?? ''} caption={note?.role === 'illustration' ? t.artwork : null} empty={t.mediaEmpty} />
        </div>
        <section aria-labelledby="support-detail-facts" className="mt-6 border-t border-border pt-4">
          <h2 id="support-detail-facts" className="text-xl font-serif">{demo?t.sampleFacts:t.facts}</h2>
          <dl className="mt-3 grid gap-3 md:grid-cols-3">
            <div><dt className="text-sm text-muted-foreground">{demo?t.sampleAmount:t.amount}</dt><dd className="font-semibold">{amount === null?t.unknown:formatCurrency.format(amount)}</dd></div>
            <div><dt className="text-sm text-muted-foreground">{t.credits}</dt><dd className="font-semibold">{credits === null?t.unknown:formatNumber.format(credits)}</dd></div>
            <div><dt className="text-sm text-muted-foreground">{demo?t.sampleDate:t.date}</dt><dd className="font-semibold">{time?<time dateTime={time}>{formatTime.format(new Date(time))}</time>:t.unknown}</dd></div>
            {!demo && <div className="md:col-span-3"><dt className="text-sm text-muted-foreground">{t.status}</dt><dd>{t.unknownStatus}</dd></div>}
          </dl>
        </section>
      </article> : <section className="rounded-xl border border-border bg-card p-6">
        <h1 className="text-3xl font-serif">{t.unavailable}</h1>
        <p className="mt-2 text-muted-foreground">{t.noAccess}</p>
      </section>}
    </main>
  </Screen>
}
