import { guard } from '@/lib/guard'
import { sql } from '@/lib/db'
import type { Product } from '@/lib/types'
import { Designs } from './view'

export default async function Page({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  await guard('designs')
  const rows = await sql<Product[]>`select * from products order by rank, at desc`
  return <Designs low={(await searchParams).f === 'low'} rows={rows.map((p) => ({ code: p.code, name: p.name, cat: p.cat, typ: p.typ, occ: p.occ, price: p.price, mrp: p.mrp, stock: p.stock, photo: p.photos[0] || '', live: p.live }))} />
}
