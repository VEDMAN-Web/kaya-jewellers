import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import '@/styles/fonts.css'
import '@/styles/admin.css'
import '@/styles/panel.css'

export const metadata: Metadata = { title: 'Kaya admin panel', robots: { index: false, follow: false } }
export const dynamic = 'force-dynamic'
export default function Layout({ children }: { children: ReactNode }) {
  return <>{['hind-400', 'rozha-one-400'].map((f) => <link key={f} rel="preload" href={`/fonts/${f}.woff2`} as="font" type="font/woff2" crossOrigin="" />)}{children}</>
}
