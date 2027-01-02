import type { Viewport } from 'next'
import type { ReactNode } from 'react'
import '@/styles/type.css'
import '@/styles/shop.css'
import { catsOf, Nav } from '@/components/shop/frame'
import { Shell } from '@/components/shop/shell'
import { products, settings } from '@/lib/data'

export const revalidate = 600
export const viewport: Viewport = { themeColor: '#FBF8F6', colorScheme: 'light' }
export default async function Layout({ children }: { children: ReactNode }) {
  const [s, all] = await Promise.all([settings(), products()]), b = s.business
  const org = { '@context': 'https://schema.org', '@type': 'JewelryStore', name: b.name, url: process.env.SITE_URL, telephone: b.phone, email: b.email, image: `${process.env.SITE_URL}/img/13a-640.webp`, address: { '@type': 'PostalAddress', streetAddress: b.address, addressLocality: 'Rajkot', addressRegion: 'Gujarat', addressCountry: 'IN' } }
  return <>
    {['italiana', 'albert-400'].map((f) => <link key={f} rel="preload" href={`/fonts/${f}.woff2`} as="font" type="font/woff2" crossOrigin="" />)}
    <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, '\\u003c') }} />
    <Shell nav={<Nav />} free={s.shop.free} cats={catsOf(all, s.filters.cat.filter((o) => o.on).map((o) => o.t)).slice(0, 4)}>{children}</Shell>
  </>
}
