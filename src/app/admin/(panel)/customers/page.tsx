import { guard } from '@/lib/guard'
import { sql } from '@/lib/db'
import { Customers } from './view'

export default async function Page() {
  await guard('customers')
  // One row for each phone number, whether or not the person made an account.
  const rows = await sql<{ phone: string; name: string; email: string; city: string; n: number; v: number; last: Date; first: Date; account: boolean }[]>`
    with o as (select phone, (array_agg(name order by at desc))[1] name, (array_agg(email order by at desc))[1] email, (array_agg(addr->>'city' order by at desc))[1] city, count(*)::int n, sum(total)::int v, max(at) last, min(at) first, bool_or(customer_id is not null) account from orders where not draft and stage >= 0 group by phone),
    c as (select phone, name, email, '' city, 0 n, 0 v, at last, at first, true account from customers c where not exists (select 1 from orders o where not o.draft and o.stage >= 0 and (o.customer_id = c.id or (c.phone <> '' and o.phone = c.phone))))
    select * from o union all select * from c order by last desc limit 3000`
  return <Customers rows={rows.map((r) => ({ ...r, last: r.last.toISOString(), first: r.first.toISOString() }))} />
}
