import React from 'react'

import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { OrganizationLogo } from './organization-logo'

describe('organization logo identity', () => {
  it('uses the supplied official logo as decorative media next to the written name', () => {
    const html = renderToStaticMarkup(<OrganizationLogo size={40} logoUrl="/images/producteurs/habeebee/identity/logo.png" />)
    expect(html).toContain('src="/images/producteurs/habeebee/identity/logo.png"')
    expect(html).toContain('alt=""')
    expect(html).toContain('width="40"')
    expect(html).not.toContain('portrait')
  })

  it('does not render a fallback mark without a valid supplied asset', () => {
    for (const logoUrl of [undefined, null, '', '//cdn.invalid/logo.png', 'https://cdn.invalid/logo.png', '/not-an-image']) {
      expect(renderToStaticMarkup(<OrganizationLogo size={32} logoUrl={logoUrl} />)).toBe('')
    }
  })
})
