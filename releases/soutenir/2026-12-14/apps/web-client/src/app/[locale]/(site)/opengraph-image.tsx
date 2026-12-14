import { ImageResponse } from 'next/og'

const lisiaro = process.env.MTC_LISIARO_PREVIEW === '1'
const name = lisiaro ? 'Lisiaro' : 'Make the Change'
export const alt = name
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const labels = {
  fr: 'Soutenir le vivant.',
  en: 'Support nature.',
  nl: 'Steun de natuur.',
} as const

export default async function Cover({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const subtitle = labels[locale === 'en' || locale === 'nl' ? locale : 'fr']
  return new ImageResponse(
    <div style={{
      background: lisiaro ? '#F8F3E8' : '#FFFFFF',
      color: lisiaro ? '#234B36' : '#172B23',
      width: '100%', height: '100%', display: 'flex',
      flexDirection: 'column', justifyContent: 'center', padding: 82,
    }}>
      {lisiaro && (
        <svg width="96" height="96" viewBox="0 0 64 64" aria-hidden="true">
          <rect width="64" height="64" rx="14" fill="#234B36" />
          <path fill="#F8F3E8" d="M8 16Q8 10 15 10H52L55 17C44 15 40 20 34 25Q22 38 8 36Z" />
          <path fill="#F8F3E8" d="M8 48C25 51 30 39 41 36Q48 33 56 33V47Q56 54 49 54H15Q9 54 8 48Z" />
        </svg>
      )}
      <div style={{ display: 'flex', marginTop: 17, fontSize: 106, lineHeight: 1, fontWeight: 700 }}>{name}</div>
      <div style={{ display: 'flex', marginTop: 24, fontSize: 44 }}>{subtitle}</div>
    </div>,
    size,
  )
}
