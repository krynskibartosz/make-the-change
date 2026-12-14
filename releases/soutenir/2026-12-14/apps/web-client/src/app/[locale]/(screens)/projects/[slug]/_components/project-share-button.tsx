'use client'

import { Check, Share2 } from 'lucide-react'
import { useLocale, useTranslations } from 'next-intl'
import { useState } from 'react'
import { useToast } from '@/components/ui/use-toast'

type ProjectShareButtonProps = {
  projectName: string
  projectSlug: string
}

export function ProjectShareButton({ projectName, projectSlug }: ProjectShareButtonProps) {
  const t = useTranslations('products.detail_page')
  const locale = useLocale()
  const fallback = locale === 'nl'
    ? { share: 'Project delen', share_success: 'Link gekopieerd', share_error: 'Link kopiëren mislukt' }
    : locale === 'en'
      ? { share: 'Share project', share_success: 'Link copied', share_error: 'Could not copy the link' }
      : { share: 'Partager le projet', share_success: 'Lien copié', share_error: 'Impossible de copier le lien' }
  const label = (key: keyof typeof fallback) => t.has(key) ? t(key) : fallback[key]
  const [hasCopied, setHasCopied] = useState(false)
  const { toast } = useToast()

  const handleShare = async () => {
    const url = `${window.location.origin}/projects/${projectSlug}`

    if (navigator.share) {
      try {
        await navigator.share({ title: projectName, text: `Check out ${projectName} on Make The Change!`, url })
        return
      } catch (error) {
        if ((error as Error).name !== 'AbortError') console.error('Error sharing:', error)
      }
    }

    try {
      await navigator.clipboard.writeText(url)
      setHasCopied(true)
      toast({ title: label('share_success'), variant: 'success' })
      setTimeout(() => setHasCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy project link', error)
      toast({ title: label('share_error'), variant: 'destructive' })
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      aria-label={label('share')}
      className="flex h-11 w-11 items-center justify-center rounded-full"
    >
      <span data-mtc-media className="flex h-9 w-9 items-center justify-center rounded-full border border-white/30 bg-black/70 text-white backdrop-blur-md transition-all active:scale-95 hover:bg-black/80">
        {hasCopied ? (
          <Check className="h-[18px] w-[18px] scale-110 text-marketing-positive-500 transition-all duration-300" />
        ) : (
          <Share2 className="h-[18px] w-[18px] transition-transform duration-300" />
        )}
      </span>
    </button>
  )
}
