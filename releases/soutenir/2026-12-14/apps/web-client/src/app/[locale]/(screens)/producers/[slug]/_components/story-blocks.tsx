import { ArrowUpRight } from 'lucide-react'
import { photoSrcSet } from '@/lib/media/photo-srcset'
import type { StoryBlock, VisualAsset } from '@/app/[locale]/(site)/producers/_features/mock-producers'
import { producerTypography as typo } from './producer-typography'

type StoryBlocksProps = {
  blocks?: StoryBlock[]
  assets?: VisualAsset[]
  producerName?: string
  desktopIntro?: string
}

export function StoryBlocks({ blocks, assets, producerName, desktopIntro }: StoryBlocksProps) {
  if (!blocks || blocks.length === 0) return null

  const MAX_STORY_BLOCKS = 4
  const visibleBlocks = blocks.slice(0, MAX_STORY_BLOCKS)

  const storySubtitle = producerName
    ? `Quelques repères sur l'histoire ${/^[AEIOUHaeiouÀ-Ö]/i.test(producerName) ? "d'" : 'de '}${producerName}.`
    : "Quelques repères sur l'histoire de ce partenaire."

  return (
    <section className="px-4">
      <h2 className={typo.sectionTitle}>L&apos;histoire</h2>
      <p className={`mt-1.5 mb-4 ${typo.sectionSubtitle}`}>{storySubtitle}</p>

      <div className="flex flex-col gap-6">
        {visibleBlocks.map((block, index) => {
          const asset = assets?.find(({ url }) => url === block.imageUrl)
          const source = asset?.sourceUrl?.startsWith('https://') ? asset.sourceUrl : undefined

          return (
            <article key={index} className="flex flex-col gap-3">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#1A1F26]">
                <img src={block.imageUrl} {...photoSrcSet(block.imageUrl, 'editorialInline')} loading="lazy" decoding="async" alt={asset?.alt || block.title} className="h-full w-full object-cover" data-story-crop={block.imageUrl.endsWith("/trilogy/media/story-1-v2.png") ? "letterbox" : undefined} />
              </div>

              <div>
                <h3 className={typo.cardTitleLarge}>{block.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-white/64">
                  <span className={index === 0 && desktopIntro ? 'lz-partner-handheld' : undefined}>{block.body}</span>
                  {index === 0 && desktopIntro && <span className="lz-partner-desktop">{desktopIntro}</span>}
                </p>
                {source && (
                  <a className="lz-producer-source" href={source} target="_blank" rel="noreferrer">
                    Source de l’image <ArrowUpRight size={13} aria-hidden />
                  </a>
                )}
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
