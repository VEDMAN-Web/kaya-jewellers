import { guard } from '@/lib/guard'
import { sql } from '@/lib/db'
import { Coupons } from './view'

export default async function Page() {
  await guard('coupons')
  const rows = await sql`select c.*, (select coalesce(sum(disc), 0)::int from orders o where o.coupon = c.code and not o.draft and o.stage >= 0) gave, (select coalesce(sum(total), 0)::int from orders o where o.coupon = c.code and not o.draft and o.stage >= 0) sales from coupons c order by at desc`
  return <Coupons rows={rows.map((c) => ({ code: c.code, kind: c.kind, amount: String(c.amount), min: String(c.min), max_uses: c.max_uses ? String(c.max_uses) : '', used: c.used, ends: c.ends ? new Date(new Date(c.ends).getTime() + 198e5).toISOString().slice(0, 10) : '', active: c.active, gave: c.gave, sales: c.sales }))} />
}
