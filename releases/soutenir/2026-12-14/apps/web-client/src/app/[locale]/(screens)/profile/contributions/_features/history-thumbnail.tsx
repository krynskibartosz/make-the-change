'use client'

import { useState } from 'react'
import { HandHeart, ReceiptText, Sprout } from 'lucide-react'

const ICONS = { support: HandHeart, contribution: Sprout, order: ReceiptText }
type Kind = keyof typeof ICONS

export function HistoryThumbnail({ kind, src }: { kind: Kind; src?: string | null }) {
  // A failed thumbnail leaves the operation recognizable without displaying a broken image.
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  const Icon = ICONS[kind]
  const showImage = Boolean(src && failedSrc !== src)
  return (
    <span className="lz-h-thumbnail" data-history-kind={kind} aria-hidden="true">
      {showImage && src ? <img src={src} alt="" width="44" height="44" decoding="async" loading="lazy"
        onError={() => setFailedSrc(src)} /> : <Icon size={19} />}
    </span>
  )
}
