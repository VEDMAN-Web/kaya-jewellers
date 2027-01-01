import { sql } from '@/lib/db'

export async function GET(r: Request) {
  const u = new URL(r.url).searchParams, q = (u.get('q') || '').trim().slice(0, 60), codes = (u.get('codes') || '').split(',').filter(Boolean).slice(0, 60)
  if (codes.length) return Response.json({ list: await sql`select code, slug, name, price, mrp, stock, photos[1:2] photos, occ, typ, cat, tone, stone, look, d, rank, set_text, cardinality(box) n from products where live and code in ${sql(codes)}`, n: codes.length })
  if (q.length < 2) return Response.json({ list: [], n: 0 })
  const like = '%' + q.replace(/[%_\\]/g, '\\$&') + '%'
  const list = await sql`select code, slug, name, price, photos[1:1] photos, count(*) over ()::int total from products where live and (name || ' ' || code || ' ' || look || ' ' || cat || ' ' || typ || ' ' || occ) ilike ${like} order by rank limit 4`
  if (!list.length) await sql`insert into taps (day, kind, name) values (current_date, 'miss', ${q.toLowerCase()}) on conflict (day, kind, name) do update set n = taps.n + 1`
  return Response.json({ list, n: list[0]?.total || 0 })
}
