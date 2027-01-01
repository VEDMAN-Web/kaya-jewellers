import { settings } from '@/lib/data'
import { sql } from '@/lib/db'
import { guard } from '@/lib/guard'
import meta from '@/lib/photos.json'
import { Home } from './view'

export default async function Page() {
  await guard('home')
  const [s, rows] = await Promise.all([settings(), sql<{ code: string; name: string; photos: string[]; occ: string }[]>`select code, name, photos, occ from products where live order by rank`])
  // Some designs have a tall arch photo made for the first screen.
  const arch = (p: string) => { const a = 'arch' + (/^\d\d/.exec(p)?.[0] || '-'); return a in meta ? a : p }
  return <Home home={s.home} faq={s.faq.home.length} occ={s.filters.occ.filter((o) => o.on).map((o) => o.t)} list={rows.map((p) => ({ code: p.code, name: p.name, photo: p.photos[0] || '', tall: arch(p.photos[0] || ''), photos: p.photos }))} />
}
