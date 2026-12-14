export const studioMediaFile = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}[.]jpg$/
export function isStudioPublicMedia(path:unknown):boolean{
  return typeof path==='string' && path.startsWith('/images/lisiaro/studio-media/') && studioMediaFile.test(path.slice('/images/lisiaro/studio-media/'.length))
}
