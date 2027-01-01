import { settings } from '@/lib/data'
import { sql } from '@/lib/db'
import { guard } from '@/lib/guard'
import meta from '@/lib/photos.json'
import { Photos } from './view'

export default async function Page() {
  await guard('photos')
  const [media, rows, s] = await Promise.all([sql`select * from media m where not exists (select 1 from problems p where m.ref = any (p.photos)) order by at desc`, sql<{ code: string; name: string; photos: string[] }[]>`select code, name, photos from products order by rank`, settings()])
  const text = JSON.stringify([s.home, s.collections]), used = (ref: string) => { const p = rows.find((r) => r.photos.includes(ref)); return p ? { name: p.name, code: p.code } : text.includes('"' + ref + '"') ? { name: 'Home or Collection page', code: '' } : null }
  const own = media.map((m) => ({ ref: m.ref as string, alt: m.alt as string, w: m.w as number, h: m.h as number, kb: Math.round(m.bytes / 1024), at: (m.at as Date).toISOString(), use: used(m.ref), own: true }))
  const old = Object.entries(meta as unknown as Record<string, number[]>).filter(([k]) => used(k)).map(([ref, [w, h]]) => ({ ref, alt: used(ref)!.name, w, h, kb: 0, at: '', use: used(ref), own: false }))
  return <Photos rows={[...own, ...old]} />
}
