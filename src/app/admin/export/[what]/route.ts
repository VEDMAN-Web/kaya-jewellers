import { sql } from '@/lib/db'
import { designs, series, span } from '@/lib/stats'
import { may, staff } from '@/lib/who'
import { clock, full, STAGES } from '@/lib/words'
import type { Address } from '@/lib/types'

// A text that starts with = + - @ could run as a formula in Excel, so it gets a quote in front.
const cell = (v: unknown) => { const t = String(v ?? ''); return '"' + (typeof v === 'string' && /^[=+\-@\t]/.test(t) ? "'" + t : t).replace(/"/g, '""') + '"' }
/** Files that open in Excel. */
export async function GET(r: Request, { params }: { params: Promise<{ what: string }> }) {
  const me = await staff(), { what } = await params, d = span(new URL(r.url).searchParams.get('d') || undefined), part = { orders: 'orders', customers: 'customers', designs: 'report', days: 'dashboard' }[what]
  if (!me || !part || !may(me, part)) return new Response('Not allowed', { status: 403 })
  let rows: unknown[][] = []
  if (what === 'orders') rows = [['Order', 'Date', 'Name', 'Phone', 'Email', 'Address', 'Pieces', 'Designs', 'Items', 'Discount', 'Coupon', 'Delivery', 'Total', 'Payment', 'Paid', 'Stage', 'Courier', 'Tracking number'], ...(await sql`select o.*, (select string_agg(i.code || ' x ' || i.qty, ', ') from order_items i where i.order_id = o.id) list, (select sum(qty)::int from order_items i where i.order_id = o.id) pcs from orders o where not draft order by at desc limit 20000`).map((o) => [o.no, clock(o.at), o.name, o.phone, o.email, full(o.addr as Address), o.pcs, o.list, o.sub, o.disc, o.coupon, o.ship, o.total, o.pay === 'cod' ? 'Cash on delivery' : 'Online', o.paid, o.stage < 0 ? 'Cancelled' : STAGES[o.stage], o.courier, o.awb])]
  if (what === 'customers') rows = [['Name', 'Phone', 'Email', 'City', 'Orders', 'Bought so far', 'First order', 'Last order'], ...(await sql`select max(name) name, phone, max(email) email, max(addr->>'city') city, count(*)::int n, sum(total)::int v, min(at) a, max(at) b from orders where not draft and stage >= 0 group by phone order by v desc limit 20000`).map((c) => [c.name, c.phone, c.email, c.city, c.n, c.v, clock(c.a), clock(c.b)])]
  if (what === 'designs') rows = [['Code', 'Design', 'Style', 'Opened', 'Saved', 'Orders', 'Pieces', 'Sales', 'Stock'], ...(await designs(d)).map((p) => [p.code, p.name, p.typ, p.opened, p.hearts, p.orders, p.pieces, p.sales, p.stock])]
  if (what === 'days') { const s = await series(d), v = s.of('visitors').a, w = s.of('views').a, o = s.of('orders').a, t = s.of('sales').a; rows = [[d === '1' ? 'Hour' : 'Day', 'Visitors', 'Page views', 'Orders', 'Sales'], ...s.labels.map((l, i) => [l, v[i], w[i], o[i], t[i]])] }
  return new Response('\ufeff' + rows.map((x) => x.map(cell).join(',')).join('\r\n'), { headers: { 'content-type': 'text/csv; charset=utf-8', 'content-disposition': `attachment; filename="kaya-${what}.csv"`, 'cache-control': 'no-store' } })
}
