import type { Metadata } from 'next'
import { Page, Top } from '@/components/shop/frame'
import { mini, products } from '@/lib/data'
import { Cart } from './view'

export const metadata: Metadata = { title: 'Your Cart | Kaya Jewellery', robots: { index: false } }
export default async function P() {
  const all = await products()
  return <Page v={4} name="Cart"><Top v={4} cls="slim" crumbs={[['Shop', '/collection'], ['Cart']]} /><Cart small={all.filter((p) => p.stock && p.price < 700).slice(0, 8).map(mini)} /></Page>
}
