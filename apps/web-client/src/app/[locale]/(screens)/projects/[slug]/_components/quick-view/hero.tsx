'use client'

import { LisiaroDomainIcon } from '@/components/lisiaro/domain-icon'

import { photoSrcSet } from '@/lib/media/photo-srcset'
import type { ProjectMediaNote } from '@/lib/media/project-media-roles'
import { ChevronLeft, ChevronRight, Images, Leaf, Play, X } from 'lucide-react'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { sanitizeImageUrl } from '@/lib/image-url'
import { cn } from '@/lib/utils'
import { ProjectShareButton } from '../project-share-button'

type ProjectQuickViewHeroProps = {
  coverImage?: string
  coverFallback?: string
  embeddedCredit?: boolean
  desktopCarnet?: boolean
  media: string[]
  notes?: Record<string, ProjectMediaNote>
  locale?: string
  projectId: string
  projectName: string
  projectSlug: string
}

type MediaItem = {
  kind: 'image' | 'video'
  src: string
}

const labels = {
  fr: { photos: 'Voir les médias', onePhoto: 'Voir la photo', oneIllustration: 'Voir l’illustration', oneVideo: 'Voir la vidéo', oneVisual: 'Voir le visuel', photo: 'Photo', illustration: 'Illustration', video: 'Vidéo', visual: 'Visuel', open: 'Ouvrir la galerie de', close: 'Fermer la galerie', previous: 'Média précédent', next: 'Média suivant', see: 'Voir le média', failed: 'Visuel indisponible', videoUnavailable: 'Votre navigateur ne prend pas en charge cette vidéo.' },
  en: { photos: 'View media', onePhoto: 'View photo', oneIllustration: 'View illustration', oneVideo: 'View video', oneVisual: 'View image', photo: 'Photo', illustration: 'Illustration', video: 'Video', visual: 'Image', open: 'Open gallery for', close: 'Close gallery', previous: 'Previous item', next: 'Next item', see: 'View item', failed: 'Image unavailable', videoUnavailable: 'Your browser cannot play this video.' },
  nl: { photos: 'Bekijk de media', onePhoto: 'Bekijk de foto', oneIllustration: 'Bekijk de illustratie', oneVideo: 'Bekijk de video', oneVisual: 'Bekijk het beeld', photo: 'Foto', illustration: 'Illustratie', video: 'Video', visual: 'Beeld', open: 'Open de galerij van', close: 'Sluit de galerij', previous: 'Vorig item', next: 'Volgend item', see: 'Bekijk item', failed: 'Beeld niet beschikbaar', videoUnavailable: 'Je browser kan deze video niet afspelen.' },
} as const

function MediaCredit({note}: {note: ProjectMediaNote}) {
  if (!note.caption) return null
  return <>{note.role === 'illustration' && (
    <LisiaroDomainIcon name="illustration" size={16} className="mr-1 inline-block align-text-bottom" />
  )}{note.caption}{note.publisher && <> <a href={note.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{note.publisher}</a></>}</>
}

export function ProjectQuickViewHero({
  coverImage,
  coverFallback,
  embeddedCredit = false,
  desktopCarnet = false,
  media,
  notes,
  locale = 'fr',
  projectId,
  projectName,
  projectSlug,
}: ProjectQuickViewHeroProps) {
  const language = locale === 'en' || locale === 'nl' ? locale : 'fr'
  const t = labels[language]
  const [unavailable, setUnavailable] = useState<Record<string, boolean>>({})
  const displayedCover = coverImage && (!coverFallback || !unavailable[coverImage]) ? coverImage
    : coverFallback && !unavailable[coverFallback] ? coverFallback : undefined
  const usableMedia = useMemo(
    () => coverFallback ? media.filter((src) => src !== coverImage || !unavailable[src]) : media,
    [media, coverImage, coverFallback, unavailable],
  )
  const mediaItems = useMemo(() => buildMediaItems(usableMedia, displayedCover), [displayedCover, usableMedia])
  const [isGalleryOpen, setIsGalleryOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [mounted, setMounted] = useState(false)
  const [controlsVisible, setControlsVisible] = useState(true)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const heroImageRef = useRef<HTMLImageElement>(null)
  const openerRef = useRef<HTMLButtonElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogTitle = useId()
  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)

  useEffect(() => setMounted(true), [])
  useEffect(() => {
    if (!isGalleryOpen || !mounted) return
    const dialog = dialogRef.current
    const opener = openerRef.current
    if (!dialog || dialog.open) return
    dialog.showModal()
    closeRef.current?.focus({ preventScroll: true })
    return () => {
      if (dialog.open) dialog.close()
      if (opener?.isConnected) opener.focus({ preventScroll: true })
    }
  }, [isGalleryOpen, mounted])

  useEffect(() => {
    const node = heroImageRef.current
    if (displayedCover && coverFallback && node?.complete && !node.naturalWidth) {
      setUnavailable((previous) => previous[displayedCover] ? previous : {...previous, [displayedCover]: true})
    }
  }, [coverFallback, displayedCover])

  const hasGallery = mediaItems.length > 0
  const activeMedia = mediaItems[activeIndex] ?? mediaItems[0]
  const coverNote = displayedCover ? notes?.[displayedCover] : undefined
  const activeNote = activeMedia ? notes?.[activeMedia.src] : undefined
  const hasMultipleMedia = mediaItems.length > 1
  const galleryLabel = hasMultipleMedia ? t.photos
    : mediaItems[0]?.kind === 'video' ? t.oneVideo
    : activeNote?.role === 'field' ? t.onePhoto
    : activeNote?.role === 'illustration' ? t.oneIllustration : t.oneVisual
  const mediaTypeLabel = activeMedia?.kind === 'video' ? t.video
    : activeNote?.role === 'field' ? t.photo
    : activeNote?.role === 'illustration' ? t.illustration : t.visual

  const openGalleryAt = (index: number) => {
    if (!mediaItems.length) return
    setActiveIndex(index)
    setControlsVisible(true)
    setIsGalleryOpen(true)
  }

  const showPrevious = () => {
    setActiveIndex((current) => (current - 1 + mediaItems.length) % mediaItems.length)
  }

  const showNext = () => {
    setActiveIndex((current) => (current + 1) % mediaItems.length)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0]
    if (!touch) return

    touchStartX.current = touch.clientX
    touchStartY.current = touch.clientY
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return
    const touch = e.changedTouches[0]
    if (!touch) return

    const diffX = touchStartX.current - touch.clientX
    const diffY = touchStartY.current - touch.clientY

    if (Math.abs(diffX) < 10 && Math.abs(diffY) < 10) {
      setControlsVisible((v) => !v)
    } else if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 50 && hasMultipleMedia) {
      if (diffX > 0) showNext()
      else showPrevious()
    }

    touchStartX.current = null
    touchStartY.current = null
  }

  return (
    <>
      <section data-mtc-wide-project-hero data-lz-organic-light>
        <div data-mtc-media className="relative aspect-[4/3] max-h-[320px] overflow-hidden bg-muted/40">
          <button
            type="button"
            onClick={() => openGalleryAt(0)}
            disabled={!hasGallery}
            data-project-gallery-trigger
            ref={openerRef}
            aria-haspopup="dialog"
            className={cn(
              'absolute inset-0 z-0 block h-full w-full overflow-hidden text-left',
              hasGallery ? 'cursor-zoom-in' : 'cursor-default',
            )}
            aria-label={
              hasGallery ? `${t.open} ${projectName}` : t.failed
            }
          >
            {displayedCover ? (
              <img
                key={displayedCover}
                ref={heroImageRef}
                src={displayedCover}
                {...photoSrcSet(displayedCover, desktopCarnet ? 'projectCarnetHero' : 'detail')}
                onError={coverFallback ? () => setUnavailable((previous) => previous[displayedCover] ? previous : {...previous, [displayedCover]: true}) : undefined}
                fetchPriority="high"
                data-mtc-photo-focus={projectSlug === 'recifs-coraux-karimunjawa' ? 'reef' : undefined}
                alt={coverNote?.alt || projectName}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary/10 to-muted">
                <Leaf className="h-16 w-16 text-primary/50" aria-hidden="true" />
                <span className="sr-only">{t.failed}</span>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-black/5 to-transparent" />
          </button>

          {hasGallery ? (
            <div data-project-gallery-label className="pointer-events-none absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-full border border-white/30 bg-black/70 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
              {hasMultipleMedia
                ? <LisiaroDomainIcon name="galerie" size={16} />
                : <Images className="h-3.5 w-3.5" aria-hidden="true" />}
              <span>{galleryLabel}</span>
            </div>
          ) : null}

          {embeddedCredit && coverNote?.caption && (
            <p data-lisiaro-media-credit className="absolute top-3 left-3 right-auto z-10 m-0 max-w-[85%] rounded-md bg-black/75 px-2.5 py-1 text-[11px] font-medium text-white sm:top-4 sm:left-4">
              <MediaCredit note={coverNote} />
            </p>
          )}
          <div data-lisiaro-glass-exclude className="absolute bottom-4 right-4 z-10 flex gap-2">
            <div onClick={(event) => event.stopPropagation()}>
              <ProjectShareButton projectName={projectName} projectSlug={projectSlug} />
            </div>
          </div>
        </div>
      </section>

      {mounted &&
        isGalleryOpen &&
        createPortal(
          <dialog
            ref={dialogRef}
            aria-labelledby={dialogTitle}
            onCancel={(event) => { event.preventDefault(); setIsGalleryOpen(false) }}
            onKeyDown={(event) => {
              if (event.key !== 'Tab' || activeMedia?.kind === 'video') return
              // Safari can move focus to browser chrome before a link. Keep image galleries
              // on their visible controls; native video retains its own keyboard controls.
              const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'))
                .filter((element) => element.tabIndex >= 0 && element.getClientRects().length > 0)
              if (!controls.length) return
              event.preventDefault()
              const current = controls.indexOf(document.activeElement as HTMLElement)
              const index = current < 0 ? (event.shiftKey ? controls.length - 1 : 0)
                : (current + (event.shiftKey ? -1 : 1) + controls.length) % controls.length
              controls[index]?.focus({ preventScroll: true })
            }}
            data-mtc-media
            data-lisiaro-project-gallery
            className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none flex-col border-0 bg-black p-0 text-white open:flex motion-safe:animate-in motion-safe:fade-in motion-safe:duration-200"
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
              <div className="min-w-0">
                <p id={dialogTitle} className="truncate text-sm font-semibold text-white">{projectName}</p>
                <p aria-live="polite" className="text-xs text-white/70">
                  {mediaItems.length > 0
                    ? `${mediaTypeLabel} · ${activeIndex + 1} / ${mediaItems.length}`
                    : t.visual}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsGalleryOpen(false)}
                ref={closeRef}
                aria-label={t.close}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition-colors hover:bg-white/20 active:bg-white/30"
              >
                <X className="h-5 w-5 text-white/80" />
              </button>
            </div>

            {/* Media */}
            <div
              className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden"
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {activeMedia ? (
                activeMedia.kind === 'video' ? (
                  <video
                    key={activeMedia.src}
                    className="max-h-full max-w-full object-contain"
                    controls
                    playsInline
                    preload="metadata"
                  >
                    <source src={activeMedia.src} type={getVideoMimeType(activeMedia.src)} />
                    {t.videoUnavailable}
                  </video>
                ) : unavailable[activeMedia.src] ? (
                  <span className="text-sm text-white/75">{t.failed}</span>
                ) : (
                  <img
                    key={activeMedia.src}
                    src={activeMedia.src}
                    alt={activeNote?.alt || projectName}
                    onError={() => setUnavailable((previous) => previous[activeMedia.src] ? previous : {...previous, [activeMedia.src]: true})}
                    className="max-h-full max-w-full object-contain"
                  />
                )
              ) : null}

              {hasMultipleMedia ? (
                <div
                  className={cn(
                    'transition-opacity duration-200',
                    controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none',
                  )}
                >
                  <button
                    type="button"
                    onClick={showPrevious}
                    tabIndex={controlsVisible ? undefined : -1}
                    aria-label={t.previous}
                    className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white transition-colors hover:bg-black/70"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={showNext}
                    tabIndex={controlsVisible ? undefined : -1}
                    aria-label={t.next}
                    className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/45 text-white transition-colors hover:bg-black/70"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </div>
              ) : null}
            </div>

            {activeNote?.caption && (!activeMedia || !unavailable[activeMedia.src]) && (
              <p className="px-4 py-2 text-center text-xs text-white/80">
                <MediaCredit note={activeNote} />
              </p>
            )}
            {/* Thumbnails */}
            {hasMultipleMedia ? (
              <div
                className={cn(
                  'border-t border-white/10 px-4 py-3 transition-opacity duration-200',
                  controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none',
                )}
              >
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {mediaItems.map((item, index) => (
                    <button
                      key={`${item.src}-${index}`}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      className={cn(
                        'relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border transition-all',
                        index === activeIndex
                          ? 'border-lime-400 ring-2 ring-lime-400/50'
                          : 'border-white/10 opacity-70 hover:opacity-100',
                      )}
                      tabIndex={controlsVisible ? undefined : -1}
                      aria-current={index === activeIndex ? 'true' : undefined}
                      aria-label={`${t.see} ${index + 1}`}
                    >
                      {item.kind === 'video' ? (
                        <>
                          <video
                            className="h-full w-full object-cover"
                            muted
                            playsInline
                            preload="metadata"
                          >
                            <source src={item.src} type={getVideoMimeType(item.src)} />
                          </video>
                          <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                            <Play className="h-5 w-5 text-white" />
                          </div>
                        </>
                      ) : (
                        <img
                          src={item.src}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </dialog>,
          document.body,
        )}
    </>
  )
}

function isVideoMedia(source: string): boolean {
  return /\.(mp4|webm|ogg|mov|m4v)$/i.test(source.split(/[?#]/, 1)[0] ?? '')
}

function getVideoMimeType(source: string): string {
  const normalized = (source.split(/[?#]/, 1)[0] ?? '').toLowerCase()
  if (normalized.endsWith('.mov')) return 'video/quicktime'
  if (normalized.endsWith('.webm')) return 'video/webm'
  if (normalized.endsWith('.ogg')) return 'video/ogg'
  if (normalized.endsWith('.m4v')) return 'video/x-m4v'
  return 'video/mp4'
}

function buildMediaItems(media: string[], coverImage?: string): MediaItem[] {
  const seen = new Set<string>()
  const sources = [coverImage, ...media]
    .map((entry) => sanitizeImageUrl(entry))
    .filter((entry): entry is string => Boolean(entry))

  const items: MediaItem[] = []

  for (const source of sources) {
    if (seen.has(source)) continue
    seen.add(source)
    items.push({
      kind: isVideoMedia(source) ? 'video' : 'image',
      src: source,
    })
  }

  return items
}
