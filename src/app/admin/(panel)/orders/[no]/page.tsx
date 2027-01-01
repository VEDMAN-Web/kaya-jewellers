import { notFound } from 'next/navigation'
import { settings } from '@/lib/data'
import { sql } from '@/lib/db'
import { guard } from '@/lib/guard'
import { orderByNo } from '@/lib/orders'
import { clock } from '@/lib/words'
import { One } from './view'

export default async function Page({ params }: { params: Promise<{ no: string }> }) {
  const me = await guard('orders'), o = await orderByNo((await params).no)
  if (!o) notFound()
  const [log, s, [n], probs] = await Promise.all([sql`select by_name, text, at from order_log where order_id = ${o.id} order by id desc`, settings(), sql`select count(*)::int n from orders where phone = ${o.phone} and not draft and stage >= 0`, sql`select id, kind, text, status from problems where order_id = ${o.id} order by id desc`])
  const { key, ...rest } = o
  return <One o={{ ...rest, key, at: new Date(o.at).toISOString(), eta: new Date(o.eta).toISOString().slice(0, 10) }} log={log.map((l) => ({ t: l.text, s: `${l.by_name}, ${clock(l.at)}` }))} msg={s.messages.order} owner={me.role === 'Owner'} total={n.n} problems={probs.map((p) => ({ id: p.id, kind: p.kind, text: p.text, status: p.status }))} site={process.env.SITE_URL || ''} />
}
