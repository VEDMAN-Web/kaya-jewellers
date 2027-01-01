import { guard } from '@/lib/guard'
import { settings } from '@/lib/data'
import { sql } from '@/lib/db'
import { clock } from '@/lib/words'
import { Enquiries } from './view'

export default async function Page() {
  await guard('enquiries')
  const [rows, s] = await Promise.all([sql`select * from enquiries order by at desc, id desc limit 1000`, settings()])
  return <Enquiries msg={s.messages.reply} rows={rows.map((e) => ({ id: e.id, kind: e.kind, name: e.name, phone: e.phone, email: e.email, shop: e.shop, city: e.city, ord: e.ord, msg: e.msg, status: e.status, note: e.note, at: clock(e.at) }))} />
}
