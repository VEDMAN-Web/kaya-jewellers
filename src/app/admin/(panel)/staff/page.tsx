import { sql } from '@/lib/db'
import { guard } from '@/lib/guard'
import { clock } from '@/lib/words'
import { Staff } from './view'

export default async function Page() {
  const me = await guard('staff'), [rows, log] = await Promise.all([sql`select id, name, login, role, active, seen from staff order by id`, sql`select who, text, at from audit order by id desc limit 60`])
  return <Staff me={me.id} rows={rows.map((r) => ({ id: r.id, name: r.name, login: r.login, role: r.role, active: r.active, seen: r.seen ? clock(r.seen) : 'Never' }))} log={log.map((l) => ({ t: `${l.who} ${l.text}`, s: clock(l.at) }))} />
}
