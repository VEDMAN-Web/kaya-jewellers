import { guard } from '@/lib/guard'
import { sql } from '@/lib/db'
import { clock } from '@/lib/words'
import { Reviews } from './view'

export default async function Page() {
  await guard('reviews')
  const rows = await sql`select r.*, p.name design, p.photos[1] photo, o.no from reviews r join products p on p.code = r.code join orders o on o.id = r.order_id order by r.at desc, r.id desc limit 1000`
  return <Reviews rows={rows.map((r) => ({ id: r.id, name: r.name, rating: r.rating, text: r.text, status: r.status, at: clock(r.at), design: r.design, code: r.code, photo: r.photo, no: r.no }))} />
}
