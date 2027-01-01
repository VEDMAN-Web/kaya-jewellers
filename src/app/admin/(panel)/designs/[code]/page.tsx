import { notFound } from 'next/navigation'
import { settings } from '@/lib/data'
import { sql } from '@/lib/db'
import { guard } from '@/lib/guard'
import { designs } from '@/lib/stats'
import type { Product } from '@/lib/types'
import { Edit } from './view'

export default async function Page({ params }: { params: Promise<{ code: string }> }) {
  await guard('designs')
  const { code } = await params, neu = code === 'new', [[p], s, stats, [r]] = await Promise.all([sql<Product[]>`select * from products where code = ${code}`, settings(), designs('28'), sql`select coalesce(max(rank), 0)::int + 1 n from products`])
  if (!p && !neu) notFound()
  const st = stats.find((x) => x.code === code), names = (k: keyof typeof s.filters) => s.filters[k].map((o) => o.t)
  const d = p ? { ...p, mrp: p.mrp ? String(p.mrp) : '', price: String(p.price), stock: String(p.stock) } : { code: '', slug: '', name: '', cat: names('cat')[0], typ: names('typ')[0], occ: names('occ')[0], tone: [], stone: [], box: ['1 piece', 'Velvet box'], set_text: '', look: '', d: '', wear: '', price: '', mrp: '', stock: '10', photos: [], velvet: 0, rank: r.n as number, live: false, seo_title: '', seo_desc: '' }
  return <Edit key={p ? p.code : 'new'} from={p ? p.code : ''} first={{ code: d.code, name: d.name, cat: d.cat, typ: d.typ, occ: d.occ, tone: d.tone, stone: d.stone, box: d.box, set_text: d.set_text, look: d.look, d: d.d, wear: d.wear, price: d.price, mrp: d.mrp, stock: d.stock, photos: d.photos, velvet: d.velvet, rank: d.rank, live: d.live, seo_title: d.seo_title, seo_desc: d.seo_desc }} slug={d.slug} opts={{ cat: names('cat'), typ: names('typ'), occ: names('occ'), tone: names('tone'), stone: names('stone') }} stats={st ? { opened: st.opened, hearts: st.hearts, orders: st.orders, pieces: st.pieces, sales: st.sales } : null} site={(process.env.SITE_URL || '').replace(/^https?:\/\//, '')} />
}
