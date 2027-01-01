import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = { metadataBase: new URL(process.env.SITE_URL || 'http://localhost:3000'), icons: { icon: '/icon.svg', apple: '/apple.png' }, applicationName: 'Kaya Jewellery' }
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#3E0714' }
export default function Root({ children }: { children: ReactNode }) {
  return <html lang="en-IN" suppressHydrationWarning><head><link rel="preload" href="/fonts/hind-400.woff2" as="font" type="font/woff2" crossOrigin="" /><link rel="preload" href="/fonts/rozha-one-400.woff2" as="font" type="font/woff2" crossOrigin="" /></head><body>{children}</body></html>
}
