import { guard } from '@/lib/guard'
import { sql } from '@/lib/db'
import { clock } from '@/lib/words'
import { Problems } from './view'

export default async function Page() {
  await guard('problems')
  const rows = await sql`select p.*, o.no, o.name, o.phone, o.total, o.pay, o.stage, array(select i.name from order_items i where i.order_id = o.id) items from problems p join orders o on o.id = p.order_id order by (p.status = 'new') desc, p.at desc, p.id desc limit 500`
  return <Problems rows={rows.map((p) => ({ id: p.id, kind: p.kind, text: p.text, photos: p.photos, status: p.status, reply: p.reply, at: clock(p.at), no: p.no, name: p.name, phone: p.phone, total: p.total, items: p.items }))} />
}
