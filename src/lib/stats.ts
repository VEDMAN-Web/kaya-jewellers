import 'server-only'
import { sql } from './db'
import { short } from './words'
import type { Order } from './types'

export const span = (d?: string) => (['1', '7', '28', '90'].includes(d || '') ? d! : '28')
type Row = { i: number; visitors: number; views: number; orders: number; sales: number }
/** Numbers for each day (or each hour for today), for these days and for the same number of days before. */
export async function series(d: string) {
  const n = Number(d)
  const rows = n === 1
    ? await sql<Row[]>`with h as (select g i, date_trunc('day', now()) - (case when g >= 24 then interval '1 day' else interval '0' end) + (g % 24) * interval '1 hour' a from generate_series(0, 47) g)
        select h.i, (select count(distinct sid)::int from visits v where v.at >= h.a and v.at < h.a + interval '1 hour') visitors, (select count(*)::int from visits v where v.at >= h.a and v.at < h.a + interval '1 hour') views,
        (select count(*)::int from orders o where not draft and stage >= 0 and o.at >= h.a and o.at < h.a + interval '1 hour') orders, (select coalesce(sum(total), 0)::int from orders o where not draft and stage >= 0 and o.at >= h.a and o.at < h.a + interval '1 hour') sales from h order by h.i`
    : await sql<Row[]>`with v as (select at::date d, count(distinct sid)::int visitors, count(*)::int views from visits where at >= current_date - ${2 * n - 1}::int group by 1), o as (select at::date d, count(*)::int orders, sum(total)::int sales from orders where not draft and stage >= 0 and at >= current_date - ${2 * n - 1}::int group by 1)
        select g i, coalesce(v.visitors, 0) visitors, coalesce(v.views, 0) views, coalesce(o.orders, 0) orders, coalesce(o.sales, 0) sales from generate_series(0, ${2 * n - 1}::int) g left join v on v.d = current_date - g left join o on o.d = current_date - g order by g`
  const hour = new Date().toLocaleString('en-US', { hour: 'numeric', hour12: false, timeZone: 'Asia/Kolkata' }), upTo = (Number(hour) % 24) + 1
  const now = n === 1 ? rows.slice(0, upTo) : rows.slice(0, n).reverse(), was = n === 1 ? rows.slice(24, 24 + upTo) : rows.slice(n).reverse(), ago = (i: number) => new Date(Date.now() - i * 864e5), h12 = (h: number) => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM')
  return {
    labels: n === 1 ? now.map((_, i) => h12(i)) : now.map((r) => short(ago(r.i))), before: n === 1 ? was.map(() => 'yesterday') : was.map((r) => 'on ' + short(ago(r.i))),
    of: (k: 'visitors' | 'views' | 'orders' | 'sales') => ({ a: now.map((r) => r[k]), b: was.map((r) => r[k]) }), name: n === 1 ? 'Today' : `Last ${n} days`, range: n === 1 ? `Today, ${short(new Date())}, until now` : `${short(ago(n - 1))} to ${short(new Date())}`,
  }
}
const from = (d: string, back = 0) => sql`current_date - ${Number(d) * (1 + back) - 1}::int`
/** One person counts once over the whole period, not once a day. */
export const people = async (d: string) => (await sql`select count(distinct sid) filter (where at >= ${from(d)})::int a, count(distinct sid) filter (where at < ${from(d)})::int b from visits where at >= ${from(d, 1)}`)[0] as { a: number; b: number }
export async function funnel(d: string) {
  const rows = await sql`select step, count(distinct sid)::int n from steps where day >= ${from(d)} group by step`, [o] = await sql`select count(*)::int n from orders where not draft and stage >= 0 and at >= ${from(d)}`, g = (s: number) => (rows.find((r) => r.step === s)?.n as number) || 0
  return [['Visited the website', g(0), 'Everyone who came in these days'], ['Opened a design', g(1), 'of visitors looked closer'], ['Added to cart', g(2), 'of them added one'], ['Started checkout', g(3), 'of them went to checkout'], ['Placed an order', o.n as number, 'of them finished']] as [string, number, string][]
}
export const group = async (d: string, by: 'city' | 'src' | 'device' | 'path', max = 8) => {
  const rows = await sql<{ t: string; n: number }[]>`select ${sql(by)} t, count(distinct sid)::int n from visits where at >= ${from(d)} and ${sql(by)} <> '' group by 1 order by 2 desc limit 40`
  return rows.length > max ? [...rows.slice(0, max - 1), { t: 'Others', n: rows.slice(max - 1).reduce((t, r) => t + r.n, 0) }] : [...rows]
}
export const fresh = async (d: string) => (await sql`select count(distinct sid) filter (where not back)::int a, count(distinct sid) filter (where back)::int b from visits where at >= ${from(d)}`)[0] as { a: number; b: number }
export const heat = async (d: string) => (await sql`select extract(isodow from at)::int d, (extract(hour from at)::int / 2) h, count(distinct sid)::int n from visits where at >= ${from(d)} group by 1, 2`) as unknown as { d: number; h: number; n: number }[]
export const bounce = async (d: string) => (await sql`select count(*)::int n, count(*) filter (where c = 1)::int one, coalesce(avg(c), 0)::float pages from (select sid, count(*) c from visits where at >= ${from(d)} group by sid) x`)[0] as { n: number; one: number; pages: number }
export const stay = async (d: string) => Math.round(Number((await sql`select coalesce(avg(s), 0) s from (select extract(epoch from max(at) - min(at)) s from visits where at >= ${from(d)} group by sid having count(*) > 1) x`)[0].s))
export const now = async () => (await sql`select sid, path, device, city, greatest(0, extract(epoch from now() - began) / 60)::int m from live where seen > now() - interval '60 seconds' order by began desc limit 12`) as unknown as { sid: string; path: string; device: string; city: string; m: number }[]
export const online = async () => (await sql`select count(*)::int n from live where seen > now() - interval '60 seconds'`)[0].n as number
/** What each design did in these days. */
export const designs = async (d: string) => (await sql`select p.code, p.name, p.typ, p.cat, p.photos[1] photo, p.stock, p.live,
  (select count(distinct v.sid)::int from visits v where v.code = p.code and v.at >= ${from(d)}) opened, coalesce(s.orders, 0)::int orders, coalesce(s.pieces, 0)::int pieces, coalesce(s.sales, 0)::int sales, cardinality(array(select id from customers where p.code = any (saved))) hearts
  from products p left join (select i.code, count(*) orders, sum(i.qty) pieces, sum(i.qty * i.price) sales from order_items i join orders o on o.id = i.order_id where not o.draft and o.stage >= 0 and o.at >= ${from(d)} group by 1) s on s.code = p.code order by opened desc, p.rank`) as unknown as { code: string; name: string; typ: string; cat: string; photo: string; stock: number; live: boolean; opened: number; orders: number; pieces: number; sales: number; hearts: number }[]
export const orders = (max = 400) => sql<(Order & { pcs: number; pics: string[] })[]>`select o.*, (select sum(qty)::int from order_items i where i.order_id = o.id) pcs, array(select photo from order_items i where i.order_id = o.id order by price desc limit 3) pics from orders o where not draft order by at desc, id desc limit ${max}`
