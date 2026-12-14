import { ArrowUpRight } from 'lucide-react'
import type { Advantage } from '@/app/[locale]/(screens)/advantages/_features/mock-advantages'
import { Link } from '@/i18n/navigation'
import { sanitizeImageUrl } from '@/lib/image-url'
import { partnerOffersCopy } from './partner-offers-copy'
import './partner-offers.css'

type Props = {
  advantages: Advantage[]
  producerName: string
  locale?: string
  isSimulation?: boolean
  demoteDiscounts?: boolean
}

export function ProjectPartnerAdvantagesSection({
  advantages, producerName, locale = 'fr', isSimulation = false, demoteDiscounts = false,
}: Props) {
  if (advantages.length === 0) return null
  const copy = partnerOffersCopy(locale)
  const number = new Intl.NumberFormat(copy.numberLocale)

  return (
    <section className="pc-partner-offers w-full max-w-full">
      <h3 className="mb-1 text-xl font-bold text-white">{copy.advantages}{producerName.trim() ? ` · ${producerName}` : ''}</h3>
      <p className="pc-partner-offers__intro mb-4 text-xs leading-relaxed text-white/45">{copy.offersIntro}</p>
      <ul className="flex flex-col gap-3">
        {advantages.map((advantage) => {
          const experience = advantage.type === 'experience'
          const isHabeebeeVisit = experience && advantage.id === 'experience-visite-habeebee'
          const title = demoteDiscounts && advantage.id === 'code-ilanga-coffret-10' && advantage.productSlug
            ? copy.offerProduct : advantage.title
          const availability = advantage.status === 'coming_soon'
          const details = isHabeebeeVisit && advantage.details?.replace(/\s/g, '') === '2h·Bruxelles'
            ? copy.visitDetails : experience ? advantage.details || advantage.location : null
          const imageUrl = sanitizeImageUrl(advantage.imageUrl)
          const credits = Number.isFinite(advantage.priceCredits) && advantage.priceCredits >= 0
            ? `${number.format(advantage.priceCredits)} ${copy.credits}` : null
          return (
            <li key={advantage.id}>
              <Link
                href={`/advantages/${advantage.id}`}
                data-pc-offer-demoted={demoteDiscounts && !experience ? '' : undefined}
                className="pc-partner-offers__card flex items-center gap-3 rounded-lg border border-white/[0.06] bg-white/[0.025] p-2 active:bg-white/[0.06]"
              >
                <div className="pc-partner-offers__media relative h-24 w-20 shrink-0 overflow-hidden rounded-md bg-white/5">
                  {imageUrl ? <img src={imageUrl} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" /> : null}
                  {advantage.imageBadge ? (
                    <span className="absolute left-1.5 top-1.5 rounded-full bg-lime-300 px-1.5 py-0.5 text-[10px] font-black text-[#0B0F15]">
                      {advantage.imageBadge}
                    </span>
                  ) : null}
                </div>
                <div className="pc-partner-offers__content min-w-0 flex-1">
                  <p className="pc-partner-offers__tag text-[10px] font-bold uppercase text-lime-300/70">
                    {experience ? copy.experience : copy.discount}
                  </p>
                  <h4 className="pc-partner-offers__title mt-1 text-sm font-bold text-white">{title}</h4>
                  {details ? <p className="pc-partner-offers__detail mt-1 text-xs">{details}</p> : null}
                  <p className="pc-partner-offers__terms mt-1 text-sm font-bold">
                    {availability ? copy.comingSoon : credits}
                  </p>
                  {experience && isSimulation ? <p className="pc-partner-offers__trial mt-1 text-xs">{copy.trial}</p> : null}
                </div>
                <span className="pc-partner-offers__action">
                  {isHabeebeeVisit && !availability ? copy.visit : copy.offer}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
