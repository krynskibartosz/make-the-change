import { readFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { getSupportPilotAvatarAccess } from '@/lib/support-pilot/session'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const MAX_BYTES = 4 * 1024 * 1024
const BUCKET = 'lisiaro-soutenir-portraits'
const MIME = new Set(['image/jpeg', 'image/png', 'image/webp'])
const HEADERS = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff', 'Cross-Origin-Resource-Policy': 'same-origin' }
const answer = (status: number) => Response.json({ ok: status === 200 }, { status, headers: HEADERS })

export async function GET() {
  const access = await getSupportPilotAvatarAccess()
  if (!access) return new Response(null, { status: 404, headers: HEADERS })
  const identity = { ...HEADERS, 'X-Lisiaro-Profile-Initials': encodeURIComponent(access.initials) }
  try {
    const { data } = await access.client.storage.from(BUCKET).download(access.objectPath)
    if (data?.size && data.size <= 1024 * 1024) {
      return new Response(data, { headers: { ...identity, 'Content-Type': 'image/webp' } })
    }
  } catch { /* A storage outage must not reveal the private fallback. */ }
  try {
    const fallback = await readFile(path.join(process.cwd(), 'src/lib/support-pilot/portrait.png'))
    return new Response(new Uint8Array(fallback), { headers: { ...identity, 'Content-Type': 'image/png' } })
  } catch { return new Response(null, { status: 204, headers: identity }) }
}

export async function POST(request: Request) {
  const origin = request.headers.get('origin')
  if (!origin) return answer(403)
  try {
    const source = new URL(origin)
    const isLocal = process.env.NODE_ENV === 'development' &&
      ['localhost','127.0.0.1'].includes(source.hostname) && source.protocol === 'http:'
    if (source.host !== request.headers.get('host') || (!isLocal && source.protocol !== 'https:')) return answer(403)
  } catch { return answer(403) }
  const access = await getSupportPilotAvatarAccess()
  if (!access) return answer(401)
  const length = Number(request.headers.get('content-length') ?? 0)
  if (length > MAX_BYTES + 32768) return answer(413)
  if (!request.headers.get('content-type')?.startsWith('multipart/form-data;')) return answer(400)
  let file: FormDataEntryValue | null
  try { file = (await request.formData()).get('portrait') }
  catch { return answer(400) }
  if (!(file instanceof File) || !MIME.has(file.type) || !file.size) return answer(400)
  if (file.size > MAX_BYTES) return answer(413)
  let clean: Buffer
  try {
    const picture = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 25_000_000, failOn: 'warning' })
    const { format, pages } = await picture.metadata()
    if (!format || !['jpeg','png','webp'].includes(format) || (pages ?? 1) !== 1) return answer(400)
    // Decode, rotate and encode a fresh image: no hidden EXIF, location data, or scripts.
    clean = await picture.rotate().resize(512, 512, { fit: 'cover', position: 'centre', withoutEnlargement: true }).webp({ quality: 87 }).toBuffer()
  } catch { return answer(400) }
  try {
    const { error } = await access.client.storage.from(BUCKET).upload(access.objectPath, clean, {
      contentType: 'image/webp', cacheControl: '0', upsert: true,
    })
    return error ? answer(503) : answer(200)
  } catch { return answer(503) }
}
