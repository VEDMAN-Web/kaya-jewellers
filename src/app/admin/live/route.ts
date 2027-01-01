import { sql } from '@/lib/db'
import { online } from '@/lib/stats'
import { may, staff } from '@/lib/who'
import { inr, clock } from '@/lib/words'

export async function GET() {
  const me = await staff()
  if (!me) return new Response(null, { status: 401 })
  const [on, [c]] = await Promise.all([online(), sql`select (select count(*)::int from orders where not draft and stage = 0) orders, (select count(*)::int from enquiries where status = 'new') enquiries, (select count(*)::int from problems where status = 'new') problems, (select count(*)::int from reviews where status = 'new') reviews`])
  const see = (p: string, n: number) => (may(me, p) ? n : 0), notes: unknown[] = []
  if (see('problems', c.problems)) for (const r of await sql`select p.kind, o.no, p.at from problems p join orders o on o.id = p.order_id where p.status = 'new' order by p.at desc limit 3`) notes.push({ t: `${r.kind}, order ${r.no}`, s: clock(r.at), to: '/admin/problems', i: 'clock' })
  if (see('orders', c.orders)) for (const r of await sql`select no, name, total, at from orders where not draft and stage = 0 order by at desc limit 5`) notes.push({ t: `${r.name} ordered for ${inr(r.total)}`, s: `${r.no}, ${clock(r.at)}`, to: '/admin/orders/' + r.no, i: 'box' })
  if (see('enquiries', c.enquiries)) for (const r of await sql`select id, name, shop, kind, at from enquiries where status = 'new' order by at desc limit 3`) notes.push({ t: `${r.shop || r.name} sent ${r.kind === 'trade' ? 'a wholesale enquiry' : 'a message'}`, s: clock(r.at), to: '/admin/enquiries', i: 'chat' })
  return Response.json({ online: on, orders: see('orders', c.orders), enquiries: see('enquiries', c.enquiries), problems: see('problems', c.problems), reviews: see('reviews', c.reviews), notes }, { headers: { 'cache-control': 'no-store' } })
}
