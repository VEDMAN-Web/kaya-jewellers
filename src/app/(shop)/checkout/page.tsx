import type { Metadata } from 'next'
import { Page, Top } from '@/components/shop/frame'
import { settings } from '@/lib/data'
import { payKeys } from '@/lib/orders'
import { customer } from '@/lib/who'
import { sql } from '@/lib/db'
import type { Address } from '@/lib/types'
import { Checkout } from './view'

export const metadata: Metadata = { title: 'Checkout | Kaya Jewellery', robots: { index: false } }
export const dynamic = 'force-dynamic'
export default async function P() {
  const [me, { shop }, keys] = await Promise.all([customer(), settings(), payKeys()])
  const addrs = me ? await sql<Address[]>`select id, name, phone, house, area, city, state, pin, main from addresses where customer_id = ${me.id} order by main desc, id` : []
  return <Page v={4} name="Checkout"><Top v={4} cls="slim" crumbs={[['Cart', '/cart'], ['Checkout']]} /><Checkout me={me && { name: me.name, email: me.email, phone: me.phone }} addrs={[...addrs]} online={!!keys} ship={shop} /></Page>
}
