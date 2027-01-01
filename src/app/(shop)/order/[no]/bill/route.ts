import { settings } from '@/lib/data'
import { orderByNo } from '@/lib/orders'
import { customer, staff } from '@/lib/who'
import { billPage } from '@/lib/bill'

export async function GET(r: Request, { params }: { params: Promise<{ no: string }> }) {
  const o = await orderByNo((await params).no), k = new URL(r.url).searchParams.get('k'), [me, boss] = await Promise.all([customer(), staff()])
  if (!o || !(boss || (me && o.customer_id === me.id) || k === o.key)) return new Response('Not found', { status: 404 })
  return new Response(billPage(o, (await settings()).business), { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } })
}
