import { getPublishedStudioJPEG } from '@/lib/lisiaro/lisiaro-data'
import { studioMediaFile } from '@/lib/media/studio-media'

export async function GET(_request:Request,{params}:{params:Promise<{filename:string}>}){
  const {filename}=await params
  const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
  if(!studioMediaFile.test(filename))return new Response(null,{status:404,headers})
  const bytes=await getPublishedStudioJPEG(filename.slice(0,-4))
  if(!bytes)return new Response(null,{status:404,headers})
  return new Response(bytes,{headers:{...headers,'Content-Type':'image/jpeg'}})
}
