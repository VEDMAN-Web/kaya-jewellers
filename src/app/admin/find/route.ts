import { sql } from '@/lib/db'
import { may, staff } from '@/lib/who'
import { inr, ten } from '@/lib/words'

export async function GET(r: Request) {
  const me = await staff()
  if (!me) return new Response(null, { status: 401 })
  const q = (new URL(r.url).searchParams.get('q') || '').trim().slice(0, 60), like = '%' + q.replace(/[%_\\]/g, '\\$&') + '%', num = ten(q), out: unknown[] = []
  if (may(me, 'orders')) for (const o of await sql`select no, name, total, phone from orders where not draft and (no ilike ${like} or name ilike ${like} or email ilike ${like} ${num.length > 4 ? sql`or phone like ${'%' + num + '%'}` : sql``}) order by at desc limit 4`) out.push({ t: `${o.no}, ${o.name}`, s: `${inr(o.total)}, +91 ${o.phone}`, to: '/admin/orders/' + o.no, i: 'box' })
  if (may(me, 'designs')) for (const p of await sql`select code, name, photos[1] a, price from products where name ilike ${like} or code ilike ${like} order by rank limit 4`) out.push({ t: p.name, s: `${p.code}, ${inr(p.price)}`, to: '/admin/designs/' + p.code, a: p.a })
  return Response.json(out)
}
