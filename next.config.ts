import type { NextConfig } from 'next'

const headers = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  {
    key: 'Content-Security-Policy',
    value: "default-src 'self'; script-src 'self' 'unsafe-inline' https://checkout.razorpay.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://*.razorpay.com; font-src 'self'; connect-src 'self' https://*.razorpay.com; frame-src https://*.razorpay.com; base-uri 'self'; form-action 'self' https://*.razorpay.com; frame-ancestors 'self'; object-src 'none'",
  },
]

const config: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: false,
  serverExternalPackages: ['sharp', 'postgres', 'nodemailer'],
  experimental: { serverActions: { bodySizeLimit: '25mb' }, optimizePackageImports: [] },
  async headers() {
    return [
      { source: '/(.*)', headers: process.env.NODE_ENV === 'production' ? headers : headers.slice(0, 4) },
      { source: '/(img|fonts|media)/(.*)', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
    ]
  },
}
export default config
