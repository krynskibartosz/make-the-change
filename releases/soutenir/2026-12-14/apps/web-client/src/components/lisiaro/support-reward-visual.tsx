import React from 'react'
import Image from 'next/image'
import { knownRewardImage } from '@/lib/media/product-media-role'
import styles from './support-reward-visual.module.css'

type Reward = Parameters<typeof knownRewardImage>[1]
type Variant = 'thumbnail' | 'detail' | 'catalogue'

function RewardIllustration({ kind }: { kind: string }) {
  const shape = kind === 'bottle'
    ? <><path d="M13 3h8v4h-8zM15 7v7c0 3-5 4-5 9v9h14v-9c0-5-5-6-5-9V7M10 24h14"/><path d="M14 28c2-2 4-2 5-2-1 2-2 3-5 3"/></>
    : kind === 'experience'
      ? <><circle cx="17" cy="18" r="13"/><path d="m22 13-3 7-7 3 3-7 7-3Z"/></>
      : kind === 'digital'
        ? <><rect x="5" y="6" width="24" height="22" rx="3"/><path d="M5 12h24M11 20l4 4 8-8"/></>
        : <path d="m5 11 12-6 12 6v14l-12 6-12-6zM5 11l12 6 12-6M17 17v14M11 8l12 6"/>
  return <svg viewBox="0 0 34 36" focusable="false">{shape}</svg>
}

export function hasSupportRewardVisual(reward?: Reward | null): boolean {
  return Boolean(reward?.rewardLabel?.trim()
    && ['physical', 'digital', 'experience'].includes(reward.rewardType))
}

export function SupportRewardVisual({
  slug, reward, included = true, locale, variant = 'thumbnail',
}: {
  slug: string
  reward?: Reward | null
  included?: boolean
  locale: string
  variant?: Variant
}) {
  if (!included || !reward?.rewardLabel?.trim()) return null
  const { rewardType } = reward
  if (rewardType !== 'physical' && rewardType !== 'digital' && rewardType !== 'experience') return null

  const photo = knownRewardImage(slug, reward)
  const kind = photo ? 'photo'
    : rewardType === 'physical'
      ? slug === 'oliviers-sardaigne' && reward.id === 'huile-olive' ? 'bottle' : 'pack'
      : rewardType
  const illustration = locale === 'nl' ? 'Illustratie' : 'Illustration'

  return (
    <span
      className={styles[variant]}
      data-support-reward-visual={kind}
      data-support-reward-id={reward.id}
      aria-hidden="true"
    >
      <span className={styles.tile}>
        {photo ? (
          <Image
            alt=""
            src={photo}
            fill
            sizes={variant === 'catalogue' ? '(min-width: 640px) 92px, 72px' : variant === 'detail' ? '128px' : '40px'}
            className={styles.photo}
          />
        ) : <RewardIllustration kind={kind} />}
      </span>
      {!photo && variant !== 'thumbnail' ? <span className={styles.caption}>{illustration}</span> : null}
    </span>
  )
}
