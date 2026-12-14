import { IllustratedEmptyState, illustratedEmptyCopy, EmptyStateLink } from '@/components/lisiaro/illustrated-empty-state'
import { SupportDesktopNavigation } from '@/app/[locale]/_components/support-desktop-navigation'
import { publishedProducerProfiles } from '@/lib/lisiaro/lisiaro-data'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import { unstable_cache } from 'next/cache'
import { Badge, Card, CardContent } from '@make-the-change/core/ui'
import { ArrowRight, MapPin, Tractor } from 'lucide-react'
import { getLocale, getTranslations } from 'next-intl/server'
import { Link } from '@/i18n/navigation'
import { getRandomProducerImage } from '@/lib/placeholder-images'
import { isMockDataSource } from '@/lib/mock/data-source'
import { createStaticClient } from '@/lib/supabase/static'
import { asString, isRecord } from '@/lib/type-guards'
import { getMockProducers } from './_features/mock-producers'
import styles from './directory.module.css'

type ProducerRow = {
  id: string
  slug: string | null
  name_default: string | null
  images: unknown
  address_city: string | null
  address_country_code: string | null
  type: string | null
  description_default: string | null
  logoPath?: string
  editorialType?: 'apiculture' | 'soap' | 'reef'
}

const editorialTypes = {
  'ilanga-nature': 'apiculture',
  'habeebee-belgique': 'soap',
  'trilogy-ocean-restoration': 'reef',
} as const

const directoryCopy = {
  fr: { kicker: 'Le réseau Lisiaro', title: 'Les partenaires', subtitle: 'Rencontrez les producteurs et les organisations derrière les projets. Explorez leur travail et les lieux où ils agissent.', genericType: 'Partenaire', apiculture: 'Réseau apicole', soap: 'Savonnerie apicole', reef: 'Restauration marine' },
  en: { kicker: 'The Lisiaro network', title: 'Meet our partners', subtitle: 'Meet the producers and organisations behind the projects. Explore what they do and where they work.', genericType: 'Partner', apiculture: 'Beekeeping network', soap: 'Bee-based soapmaking', reef: 'Marine restoration' },
  nl: { kicker: 'Het Lisiaro-netwerk', title: 'Onze partners', subtitle: 'Maak kennis met de producenten en organisaties achter de projecten. Ontdek wat ze doen en waar ze actief zijn.', genericType: 'Partner', apiculture: 'Netwerk van imkers', soap: 'Zeepmakerij met bijenproducten', reef: 'Marien herstel' },
} as const

function formatLocation(city: string | null, countryCode: string | null, locale: string) {
  const country = countryCode && /^[a-z]{2}$/i.test(countryCode)
    ? new Intl.DisplayNames([locale], {type:'region'}).of(countryCode.toUpperCase())
    : countryCode
  return [city, country].filter(Boolean).join(' · ')
}

const toProducerRow = (value: unknown): ProducerRow | null => {
  if (!isRecord(value)) {
    return null
  }

  const id = asString(value.id)
  if (!id) {
    return null
  }

  return {
    id,
    slug: asString(value.slug) || null,
    name_default: asString(value.name_default) || null,
    images: value.images,
    address_city: asString(value.address_city) || null,
    address_country_code: asString(value.address_country_code) || null,
    type: asString(value.type) || null,
    description_default: asString(value.description_default) || null,
  }
}

const getProducers = unstable_cache(
  async (): Promise<ProducerRow[] | null> => {
    if (isMockDataSource) {
      return getMockProducers().map((producer) => ({
        id: producer.id,
        slug: producer.slug,
        name_default: producer.name_default,
        images: producer.images,
        address_city: producer.address_city,
        address_country_code: producer.address_country_code,
        type: producer.type,
        editorialType: producer.editorialIdentity
          ? editorialTypes[producer.slug as keyof typeof editorialTypes]
          : undefined,
        logoPath: producer.visualAssets?.logo,
        description_default: producer.description_default,
      }))
    }

    const supabase = createStaticClient()
    const { data, error } = await supabase.from('public_producers').select('*').order('name_default')
    if (error || data === null) return null
    return data?.map((entry) => toProducerRow(entry)).filter((entry): entry is ProducerRow => entry !== null) ?? []
  },
  ['producers-list'],
  { revalidate: 3600, tags: ['producers-list'] },
)

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const t = await getTranslations({ locale, namespace: 'producers' })

  return {
    title: t('title'),
    description: t('subtitle'),
  }
}

export default async function ProducersPage() {
  const [t, locale] = await Promise.all([getTranslations('producers'), getLocale()])
  const copy = locale === 'en' ? directoryCopy.en : locale === 'nl' ? directoryCopy.nl : directoryCopy.fr
  const [base, published] = await Promise.all([getProducers(), publishedProducerProfiles()])
  const profiles = new Map(published.map(profile => [profile.slug,profile]))
  const producers = (base ?? []).map(producer => {
    const profile = producer.slug ? profiles.get(producer.slug) : undefined
    return profile ? { ...producer, name_default: profile.displayName,
      description_default: profile.description ?? producer.description_default,
      logoPath: profile.logoPath ?? producer.logoPath,
    } : producer
  })

  return (
    <section data-mtc-producers-index className={`pb-12 pt-0 md:pb-16 md:pt-2 ${styles.directory}`}>
      {process.env.MTC_LISIARO_PREVIEW === '1' && <SupportDesktopNavigation section="projects" />}
      <header className={`py-8 md:pb-12 md:pt-24 ${styles.intro}`}>
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className={styles.kicker}>{copy.kicker}</p>
            <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-4xl">
              <span className={styles.mobileLocation}>{t('intro_title')}</span><span className={styles.desktopLocation}>{copy.title}</span>
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
              <span className={styles.mobileLocation}>{t('intro_description')}</span><span className={styles.desktopLocation}>{copy.subtitle}</span>
            </p>
          </div>
        </div>
      </header>

      <div className={`mx-auto w-full max-w-[1920px] px-4 pb-24 pt-8 md:px-8 lg:px-12 lg:pb-16 lg:pt-10 ${styles.list}`}>
        <ul className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 lg:gap-8 m-0 p-0 list-none ${styles.grid}`}>
          {producers.map((producer) => {
            const hasValidSlug =
              typeof producer.slug === 'string' && producer.slug.trim().length > 0
            const images = Array.isArray(producer.images)
              ? producer.images.filter((image): image is string => typeof image === 'string')
              : []
            const cover = images[0]
            const town = [producer.address_city, producer.address_country_code].filter(Boolean).join(', ')
            const location = formatLocation(producer.address_city, producer.address_country_code, locale)
            const type = producer.editorialType ? copy[producer.editorialType] :
              producer.type === 'partenaire' || !producer.type ? copy.genericType : producer.type

            const content = (
              <article className="h-full">
                <Card className={`h-full overflow-hidden transition-all hover:shadow-lg ${styles.card}`}>
                <div className={`aspect-video w-full overflow-hidden bg-muted ${styles.media}`}>
                  {!cover && <div className={styles.mediaFallback} aria-hidden="true"><Tractor size={37} /></div>}
                  <img
                    src={cover || getRandomProducerImage(producer.name_default?.length || 0)}
                    {...photoSrcSet(cover || getRandomProducerImage(producer.name_default?.length || 0), 'producerCard')}
                    loading="lazy"
                    decoding="async"
                    alt=""
                    className={`h-full w-full object-cover transition-transform duration-300 hover:scale-105 ${!cover ? styles.legacyMedia : ""}`}
                  />
                </div>
                <CardContent className={`p-6 ${styles.cardBody}`}>
                  <div className={`mb-4 flex items-start justify-between ${styles.cardMeta}`}>
                    <div>
                      <div className="flex items-center gap-2">
                        {producer.logoPath && <img src={producer.logoPath} alt="" width={32} height={32} decoding="async" loading="lazy" className="size-8 shrink-0 rounded-md bg-white object-contain p-0.5" />}
                        <h2 className="text-xl font-bold">{producer.name_default || t('default_name')}</h2>
                      </div>
                      {location && <div className={`mt-1 flex items-center gap-2 text-sm text-muted-foreground ${styles.location}`}>
                        <MapPin className="h-4 w-4" aria-hidden="true" />
                        <span className={styles.mobileLocation}>{town}</span>
                        <span className={styles.desktopLocation}>{location}</span>
                      </div>}
                    </div>
                    <Badge variant="secondary" className={`capitalize ${styles.mobileType}`}>{producer.type}</Badge>
                    <span className={styles.desktopType}>{type}</span>
                  </div>

                  <p className={`mb-6 line-clamp-3 text-sm text-muted-foreground ${styles.description}`}>
                    {producer.description_default || t('no_description')}
                  </p>

                  <div className={`flex items-center text-sm font-medium text-primary ${styles.cta}`}>
                    {hasValidSlug ? t('discover') : t('details_coming_soon')}
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </div>
                </CardContent>
                </Card>
              </article>
            )

            if (!hasValidSlug) {
              return (
                <li key={producer.id} className="cursor-not-allowed opacity-80">
                  {content}
                </li>
              )
            }

            return (
              <li key={producer.id}>
                <Link href={`/producers/${producer.slug}`} className={`block h-full ${styles.link}`}>
                  {content}
                </Link>
              </li>
            )
          })}
        </ul>

        {producers.length === 0 && (
          <div className="col-span-full">
            {base === null ? (
              <p className="text-muted-foreground">{illustratedEmptyCopy(locale).unavailable}</p>
            ) : (
              <IllustratedEmptyState art="projets" title={t('no_producers')} description={t('no_producers_desc')}>
                <EmptyStateLink href="/projects">{illustratedEmptyCopy(locale).projects}</EmptyStateLink>
              </IllustratedEmptyState>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
