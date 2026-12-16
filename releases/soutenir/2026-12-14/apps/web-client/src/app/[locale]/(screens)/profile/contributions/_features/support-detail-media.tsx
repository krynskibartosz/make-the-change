'use client'

import { useState } from 'react'

export function SupportDetailMedia({src, alt, caption, empty}: {src:string|null;alt:string;caption:string|null;empty:string}) {
  const [failedSource, setFailedSource] = useState<string|null>(null)
  if (!src || src === failedSource) return <p className="flex min-h-32 items-center justify-center rounded-xl border border-border bg-muted p-5 text-sm text-muted-foreground">{empty}</p>
  return <figure className="m-0 self-start">
    <img alt={alt} src={src} width={700} height={467} onError={() => setFailedSource(src)}
      className="h-auto w-full rounded-xl border border-border object-cover" />
    {caption && <figcaption className="mt-2 text-sm text-muted-foreground">{caption}</figcaption>}
  </figure>
}
