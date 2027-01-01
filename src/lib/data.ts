import 'server-only'
import { cache } from 'react'
import { sql } from './db'
import type { Mini, Product, Settings } from './types'

export const settings = cache(async () => {
  const rows = await sql<{ key: string; value: unknown }[]>`select key, value from settings where key not in ('pay', 'mail')`
  return Object.fromEntries(rows.map((r) => [r.key, r.value])) as Settings
})
export const products = cache(async () => sql<Product[]>`select * from products where live order by rank, at desc`)
export const mini = (p: Product): Mini => ({ code: p.code, slug: p.slug, name: p.name, cat: p.cat, typ: p.typ, occ: p.occ, tone: p.tone, stone: p.stone, price: p.price, mrp: p.mrp, stock: p.stock, photos: p.photos.slice(0, 2), set_text: p.set_text, look: p.look, d: p.d, rank: p.rank, n: p.box.length })
export const pick = (all: Product[], codes: string[]) => codes.map((c) => all.find((p) => p.code === c)).filter((p): p is Product => !!p)
