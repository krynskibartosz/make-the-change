'use client'

import React from 'react'

type OrganizationLogoProps = {
  logoUrl?: string | null
  size: number
  className?: string
}

/** Use next to the organisation's written name. A missing mark needs no substitute. */
export function OrganizationLogo({ logoUrl, size, className }: OrganizationLogoProps) {
  const logo = logoUrl?.trim()
  if (!logo || !/^\/(?!\/)[^\s\\]+\.(?:avif|gif|jpe?g|png|svg|webp)$/i.test(logo)) return null

  return (
    // Logos are trusted local media and already sized. No photo fallback or initials.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={logo}
      data-organization-logo=""
      src={logo}
      alt=""
      width={size}
      height={size}
      loading="lazy"
      decoding="async"
      className={className}
      onError={(event) => { event.currentTarget.hidden = true }}
    />
  )
}
