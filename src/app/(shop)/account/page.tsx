import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Page, Top } from '@/components/shop/frame'
import { sql } from '@/lib/db'
import { withItems } from '@/lib/orders'
import { customer } from '@/lib/who'
import type { Address, Order } from '@/lib/types'
import { Account } from './view'

export const metadata: Metadata = { title: 'My Account | Kaya Jewellery', robots: { index: false } }
export const dynamic = 'force-dynamic'
export default async function P() {
  const me = await customer()
  if (!me) redirect('/signin')
  const [rows, addrs] = await Promise.all([sql<Order[]>`select * from orders where customer_id = ${me.id} and not draft order by at desc limit 60`, sql<Address[]>`select id, name, phone, house, area, city, state, pin, main from addresses where customer_id = ${me.id} order by main desc, id`])
  return <Page v={4} name="Account"><Top v={4} cls="slim" crumbs={[['My account']]} /><Account me={{ name: me.name, email: me.email, phone: me.phone }} orders={(await withItems([...rows])).map((o) => ({ ...o, memo: '', at: String(new Date(o.at).toISOString()), eta: String(new Date(o.eta).toISOString()) }))} addrs={[...addrs]} /></Page>
}
