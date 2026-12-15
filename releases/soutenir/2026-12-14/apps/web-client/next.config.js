import path from 'path'
import { fileURLToPath } from 'url'
import createNextIntlPlugin from 'next-intl/plugin'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts')

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
let supabaseHostname = 'ebmjxinsyyjwshnynwwu.supabase.co'
try {
  if (supabaseUrl) {
    supabaseHostname = new URL(supabaseUrl).hostname
  }
} catch {}

const codespaceDevOrigin = process.env.MTC_CODESPACE_DEV_ORIGIN
const isCodespaceDevOrigin = process.env.NODE_ENV === 'development' &&
  /^[a-z0-9](?:[a-z0-9-]{0,56}[a-z0-9])?-3001\.app\.github\.dev$/.test(codespaceDevOrigin ?? '')

/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(isCodespaceDevOrigin ? { allowedDevOrigins: [codespaceDevOrigin] } : {}),
  ...(process.env.NODE_ENV === 'development' && process.env.MTC_APP_SURFACE === 'learn' ? { distDir: '.next-learn' } : {}),
  outputFileTracingRoot: path.join(__dirname, '../../'),
  ...(process.env.MTC_SUPPORT_AUTH_PILOT_FIXTURE === '1' ? { distDir: process.env.MTC_SUPPORT_AUTH_INVITED === '1' ? '.next-avatar-invited' : '.next-avatar-pilot' } : {}),
  ...(process.env.MTC_SUPPORT_AUTH_PILOT === '1' || process.env.MTC_SUPPORT_AUTH_INVITED === '1'
    ? { outputFileTracingIncludes: { '/api/profile/portrait': ['./src/lib/support-pilot/portrait.png'] } }
    : {}),
  reactCompiler: true,
  reactStrictMode: true,
  experimental: {
    // Two local surfaces otherwise duplicate a multi-GB cache on this checkout.
    turbopackFileSystemCacheForDev: false,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: supabaseHostname,
        pathname: '/storage/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'storage.supabase.co',
        pathname: '/v1/object/public/**',
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'plus.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'www.ilanga-nature.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.shopify.com',
      },
    ],
  },
  transpilePackages: ['@make-the-change/core'],
  async rewrites() {
    return process.env.MTC_APP_SURFACE === 'support'
      ? [{ source: '/fr/presentation', destination: '/presentation/index.html' }]
      : []
  },
  async headers() {
    const presentationHeaders = [
      { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
      { key: 'Referrer-Policy', value: 'no-referrer' },
      { key: 'Content-Security-Policy', value: "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'none'; form-action 'none'; frame-ancestors 'none'; base-uri 'none'" },
    ]
    return [
      {
        source: '/(.*)',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'X-XSS-Protection',
            value: '1; mode=block',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
          },
        ],
      },
      { source: '/:locale/member/:view', headers: [
        { key: 'Cache-Control', value: 'private, no-store' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        { key: 'Referrer-Policy', value: 'origin' }
      ] },
      { source: '/fr/presentation', headers: presentationHeaders },
      { source: '/presentation/:resource*', headers: presentationHeaders },
    ]
  },

}

export default withNextIntl(nextConfig)
