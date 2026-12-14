import type { Metadata } from 'next'
import { getLocale } from 'next-intl/server'
import { FullScreenSlideModal } from '@/app/[locale]/@modal/_components/full-screen-slide-modal'
import { ImpactWallet } from './impact-wallet'
import styles from './impact-wallet.module.css'
import { walletCopy } from './wallet-copy'

export async function generateMetadata(): Promise<Metadata> {
  return { title: walletCopy(await getLocale()).title }
}

export default async function AdvantagesBalancePage() {
  const { title } = walletCopy(await getLocale())
  return (
    <FullScreenSlideModal
      asPage title={title} fallbackHref="/advantages"
      desktopSection={process.env.MTC_LISIARO_PREVIEW === '1' ? 'advantages' : undefined}
      className={styles.chrome} contentClassName={styles.scroll}
    >
      <ImpactWallet />
    </FullScreenSlideModal>
  )
}
