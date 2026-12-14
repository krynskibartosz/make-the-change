import { LisiaroSupportHeaderBrand } from '@/components/lisiaro/brand'
import { UserRound } from 'lucide-react'
import './mobile-account-header.css'
import { CurrencyIcon } from "@/components/currency";
import { Link } from "@/i18n/navigation";
import { formatCompact } from "@/lib/formatters";

type AdventureTabHeaderProps = {
  impactPoints: number;
  balanceKnown: boolean;
  locale: string;
  verifiedAccount?: boolean;
};

export function AdventureTabHeader({ impactPoints, balanceKnown, locale, verifiedAccount = false }: AdventureTabHeaderProps) {
  const name = locale === 'en' ? 'Impact Credits' : locale === 'nl' ? 'Impactkredieten' : 'Crédits Impact'
  const unit = locale === 'en' ? (impactPoints === 1 ? 'credit' : 'credits') : locale === 'nl' ? (impactPoints === 1 ? 'krediet' : 'kredieten') : (impactPoints === 1 ? 'crédit' : 'crédits')

  const account = locale === 'en' ? 'Profile' : locale === 'nl' ? 'Profiel' : 'Profil'
  const branded = process.env.MTC_LISIARO_PREVIEW === '1' && process.env.MTC_APP_SURFACE !== 'learn'

  return (
    <div data-mtc-wide-home-tools className="relative z-50 flex w-full items-center justify-between gap-3">
      {process.env.MTC_LISIARO_PREVIEW === '1' ? (
        <span className="lisiaro-app-lockup" data-lisiaro-home-identity>
          {branded && <Link href="/profile" prefetch={false} aria-label={account} data-lisiaro-mobile-account>
            <UserRound size={20} aria-hidden />
            {verifiedAccount && <img src="/api/profile/portrait" width={34} height={34} alt="" />}
          </Link>}
          <LisiaroSupportHeaderBrand />
        </span>
      ) : <span aria-hidden="true" />}
      <div className="flex shrink-0 items-center gap-2">
        <Link
          href="/advantages/balance"
          prefetch={false}
          aria-label={balanceKnown ? `${impactPoints} ${name}` : name}
          className="lisiaro-header-credits inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors"
        >
          <CurrencyIcon kind="impactCredits" tone="inherit" className="size-4" />
          <span className="whitespace-nowrap tabular-nums">
            {balanceKnown ? `${formatCompact(impactPoints)} ${unit}` : name}
          </span>
        </Link>
      </div>
    </div>
  );
}
