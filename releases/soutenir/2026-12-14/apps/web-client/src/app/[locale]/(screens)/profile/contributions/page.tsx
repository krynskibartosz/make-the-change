import { getLocale } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { supportVerifiedAccountEnabled } from '@/lib/support-pilot/config'
import { getSupportPilotProfile } from '@/lib/support-pilot/session'
import { getMockViewerSession } from '@/lib/mock/mock-session-server'
import { requireAuth } from '@/app/[locale]/(auth)/_features/auth-guards'
import { isMockDataSource } from '@/lib/mock/data-source'
import { getMockSupports } from '@/lib/mock/mock-member-data'
import { getCurrentMockOrders } from '@/lib/mock/mock-order-history-server'
import { createClient } from '@/lib/supabase/server'
import { getCurrentIsoDate } from '@/lib/date-utils'
import { ContributionsShell } from './_features/contributions-shell'
import { ActivityList } from './_features/activity-list'
import { historyOrderThumbnail, historyProjectThumbnail } from './_features/history-thumbnail-source'
import { HistoryDesktop, type HistoryEntry } from './_features/history-desktop'

type SupportProject = {
  name_default: string | null
  slug: string | null
  status: string | null
  cover_image_url?: string | null
}

type NormalizedSupport = {
  id: string
  amount_eur: number
  amount_points: number
  status: string
  created_at: string
  project: SupportProject | null
  type: 'support'
}

type NormalizedContribution = {
  id: string
  amount_eur: number
  amount_points: number
  status: string
  created_at: string
  project: SupportProject | null
  type: 'contribution'
}

type NormalizedOrder = {
  id: string
  amount_eur: number
  amount_points: number
  status: string
  created_at: string
  product: {
    name_default: string | null
    slug: string | null
    cover_image_url?: string | null
  } | null
  type: 'order'
}

const normalizeProject = (raw: unknown): SupportProject | null => {
  const source = Array.isArray(raw) ? raw[0] : raw
  if (!source || typeof source !== 'object') return null
  const record = source as Record<string, unknown>
  return {
    name_default: typeof record.name_default === 'string' ? record.name_default : null,
    slug: typeof record.slug === 'string' ? record.slug : null,
    status: typeof record.status === 'string' ? record.status : null,
    cover_image_url:
      typeof record.cover_image_url === 'string'
        ? record.cover_image_url
        : typeof record.hero_image_url === 'string'
          ? record.hero_image_url
          : null,
  }
}

export default async function ContributionsPage() {
  const isSupportTrial = isMockDataSource && process.env.MTC_APP_SURFACE === 'support'
  if (isSupportTrial) {
    const [verified, trial, locale] = await Promise.all([
      supportVerifiedAccountEnabled ? getSupportPilotProfile() : null, getMockViewerSession(), getLocale(),
    ])
    if (verified || !trial) {
      const t = locale === 'en'
        ? { title:'Activity history', info:'Real support and purchase history is not available in this version.', guest:'Sign in to consult your trial history.', signin:'Sign in', back:'Back to my journal' }
        : locale === 'nl'
          ? { title:'Activiteitsoverzicht', info:'Echte steun- en aankoopgeschiedenis is niet beschikbaar in deze versie.', guest:'Log in om je proefgeschiedenis te bekijken.', signin:'Inloggen', back:'Terug naar mijn dagboek' }
          : { title:'Historique', info:'Cette version ne propose pas encore d’historique de soutiens ou d’achats réels.', guest:'Connecte-toi pour consulter ton historique d’essai.', signin:'Se connecter', back:'Retour à mon carnet' }
      return <ContributionsShell title={t.title} desktop={<HistoryDesktop state={verified ? 'verified' : 'guest'} locale={locale} offerVerified={supportVerifiedAccountEnabled} />}>
        <main className="relative mx-auto w-full max-w-2xl px-5 pt-28 sm:px-8" data-activity-history-status>
          <h1 className="text-3xl font-semibold">{t.title}</h1>
          <p className="mt-3 text-muted-foreground">{verified ? t.info : t.guest}</p>
          <Link prefetch={false} className="mt-4 inline-flex min-h-11 items-center underline underline-offset-4" href={verified ? '/profile' : '/login?returnTo=%2Fprofile%2Fcontributions'}>
            {verified ? t.back : t.signin}
          </Link>
        </main>
      </ContributionsShell>
    }
  }
  const user = await requireAuth()
  let activityUnavailable = false
  function historyData<T>({ data, error }: { data: T[] | null; error: unknown }): T[] {
    if (error) activityUnavailable = true
    return data ?? []
  }
  const rawSupports = isMockDataSource
    ? getMockSupports(user.id)
    : historyData(
        await (await createClient())
          .from('investments')
          .select(`
            id,
            amount_eur_equivalent,
            amount_points,
            returns_received_points,
            status,
            created_at,
            project:public_projects!project_id(
              name_default,
              slug,
              status,
              hero_image_url
            )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
      )

  const userSupports: NormalizedSupport[] = (rawSupports || []).map((inv) => ({
    id: String(inv.id),
    amount_eur: Number(inv.amount_eur_equivalent || 0),
    amount_points: Number(inv.amount_points || 0),
    status: String(inv.status || 'pending'),
    created_at: String(inv.created_at || getCurrentIsoDate()),
    project: normalizeProject(inv.project),
    type: 'support',
  }))

  // Fetch donations
  const rawDonations = isMockDataSource
    ? []
    : historyData(
        await (await createClient())
          .from('donations')
          .select(`
            id,
            amount_eur_equivalent,
            amount_points,
            status,
            created_at,
            project:public_projects!project_id(
              name_default,
              slug,
              status,
              hero_image_url
            )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
      )

  const userDonations: NormalizedContribution[] = (rawDonations || []).map((don) => ({
    id: String(don.id),
    amount_eur: Number(don.amount_eur_equivalent || 0),
    amount_points: Number(don.amount_points || 0),
    status: String(don.status || 'pending'),
    created_at: String(don.created_at || getCurrentIsoDate()),
    project: normalizeProject(don.project),
    type: 'contribution',
  }))

  // Fetch orders
  const rawOrders = isMockDataSource
    ? await getCurrentMockOrders(user.id)
    : historyData(
        await (await createClient())
          .from('orders')
          .select(`
            id,
            total_points,
            status,
            created_at,
            items:order_items(
              product_snapshot
            )
          `)
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
      )

  const userOrders: NormalizedOrder[] = (rawOrders || []).map((order) => {
    const firstItem = Array.isArray(order.items) ? order.items[0] : null
    const productSnapshot = firstItem?.product_snapshot
    const totalEuros = typeof (order as Record<string, unknown>).total_euros === 'number' ? (order as Record<string, unknown>).total_euros as number : 0
    return {
      id: String(order.id),
      amount_eur: totalEuros,
      amount_points: Number(order.total_points || 0),
      status: String(order.status || 'pending'),
      created_at: String(order.created_at || getCurrentIsoDate()),
      product: productSnapshot
        ? {
            name_default: typeof productSnapshot.name === 'string' ? productSnapshot.name : null,
            slug: null,
            cover_image_url:
              isSupportTrial
                ? historyOrderThumbnail(productSnapshot.cover_image_url, Array.isArray(order.items) ? order.items.length : 0)
                : typeof productSnapshot.cover_image_url === 'string' ? productSnapshot.cover_image_url : null,
          }
        : null,
      type: 'order',
    }
  })


  const historyAvailable = isMockDataSource && Boolean(process.env.MTC_PILOT_ORIGIN)
  const desktopEntries:HistoryEntry[] = isSupportTrial ? [...userSupports,...userDonations,...userOrders].map(item => ({
    id:item.id,kind:item.type,title:item.type==='order' ? item.product?.name_default ?? null : item.project?.name_default ?? null,
    date:item.created_at,euros:item.amount_eur,points:item.amount_points,simulated:item.status==='simulated',
    thumbnail:item.type==='order' ? item.product?.cover_image_url ?? null : historyProjectThumbnail(item.project),
  })) : []
  const desktop = isSupportTrial ? <HistoryDesktop state="trial" locale={await getLocale()} entries={desktopEntries} historyAvailable={historyAvailable} activityUnavailable={activityUnavailable} /> : null

  return (
    <ContributionsShell title="Historique du compte" desktop={desktop}>
      <ActivityList
        userSupports={userSupports}
        userDonations={userDonations}
        userOrders={userOrders}
        demo={isMockDataSource}
        supportTrial={isSupportTrial}
        supportDetail={process.env.MTC_APP_SURFACE === 'support'}
        activityUnavailable={activityUnavailable}
        historyAvailable={historyAvailable}
      />
    </ContributionsShell>
  )
}
