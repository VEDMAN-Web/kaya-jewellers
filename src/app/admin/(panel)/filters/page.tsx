import { settings } from '@/lib/data'
import { sql } from '@/lib/db'
import { guard } from '@/lib/guard'
import type { Product } from '@/lib/types'
import { Filters } from './view'

export default async function Page() {
  await guard('filters')
  const [s, rows, use] = await Promise.all([settings(), sql<Pick<Product, 'cat' | 'typ' | 'occ' | 'tone' | 'stone' | 'photos'>[]>`select cat, typ, occ, tone, stone, photos from products order by rank`, sql<{ t: string; n: number }[]>`select name t, sum(n)::int n from taps where kind = 'filter' and day > current_date - 28 group by 1 order by 2 desc limit 8`])
  const n: Record<string, Record<string, { n: number; a: string }>> = {}
  for (const k of ['cat', 'typ', 'occ', 'tone', 'stone'] as const) { n[k] = {}; for (const p of rows) for (const t of [p[k]].flat()) { const x = (n[k][t] ||= { n: 0, a: p.photos[0] || '' }); x.n++ } }
  return <Filters filters={s.filters} cols={s.collections} used={n} taps={[...use]} />
}
