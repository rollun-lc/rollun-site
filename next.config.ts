import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // AD-12: single process serves site + /admin + local API.
  // Standalone output produces a thin Node runtime image for Docker.
  output: 'standalone',
  // Next 16 Cache Components (formerly PPR / dynamicIO surface).
  cacheComponents: true,
  images: {
    // Emit webp from /_next/image (Media owns the source format too).
    formats: ['image/webp'],
    // Canonical widths — single source of truth, mirrored from Media.upload.imageSizes.
    // Next requires every imageSizes value to be < the smallest deviceSize.
    deviceSizes: [640, 1024, 1600, 2400],
    imageSizes: [256],
    // Allow optimizing the same-origin path Payload serves uploads at
    // (`/api/media/file/<filename>`), and nothing else.
    localPatterns: [{ pathname: '/api/media/**' }],
  },
  // Security headers on every response (Trello iO6qV4k3). No Content-Security-Policy
  // yet: Next and the Payload admin use inline scripts, and a wrong policy breaks
  // the site silently — it needs its own check on a running build.
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          // No framing by other sites (clickjacking); same-origin keeps the
          // Payload admin live preview working.
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          // The browser must not guess a content type (an upload served as script).
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
          // HTTPS only for a year once seen (Caddy serves TLS for every site name).
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
        ],
      },
    ]
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
