import { getLocale } from 'next-intl/server'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { ImpactWallet } from '@/app/[locale]/(screens)/advantages/balance/impact-wallet'
import styles from '@/app/[locale]/(screens)/advantages/balance/impact-wallet.module.css'
import { walletCopy } from '@/app/[locale]/(screens)/advantages/balance/wallet-copy'

export default async function AdvantagesBalanceModalPage() {
  const { title } = walletCopy(await getLocale())
  return (
    <FullScreenSlideModal
      title={title} accessibleLabel={title} fallbackHref="/advantages" headerMode="back"
      desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'advantages' : undefined}
      className={styles.chrome} contentClassName={styles.scroll}
    >
      <ImpactWallet />
    </FullScreenSlideModal>
  )
}
