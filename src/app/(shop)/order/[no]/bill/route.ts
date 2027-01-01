import { settings } from '@/lib/data'
import { orderByNo } from '@/lib/orders'
import { customer, may, staff } from '@/lib/who'
import { billPage } from '@/lib/bill'

export async function GET(r: Request, { params }: { params: Promise<{ no: string }> }) {
  const o = await orderByNo((await params).no), ask = new URL(r.url).searchParams, k = ask.get('k'), [me, who] = await Promise.all([customer(), staff()]), boss = !!who && may(who, 'orders')
  if (!o || !(boss || (me && o.customer_id === me.id) || k === o.key)) return new Response('Not found', { status: 404 })
  return new Response(billPage(o, (await settings()).business, boss && ask.has('slip')), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })
}
