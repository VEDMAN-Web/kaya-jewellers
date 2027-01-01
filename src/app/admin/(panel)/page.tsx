import { mailbox } from '@/lib/mail'
import { payKeys } from '@/lib/orders'
import { settings } from '@/lib/data'
import { sql } from '@/lib/db'
import { guard } from '@/lib/guard'
import { designs, funnel, group, online, people, series, span } from '@/lib/stats'
import { may } from '@/lib/who'
import { inr, STAGES, word } from '@/lib/words'
import { Dash } from './dash'

export default async function Page({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  const me = await guard('dashboard'), d = span((await searchParams).d), sales = may(me, 'orders')
  const [s, ppl, on, fun, cities, top, stages, packs, set, pay, box, [n]] = await Promise.all([
    series(d), people(d), online(), funnel(d), group(d, 'city', 6), designs(d),
    sql`select stage, count(*)::int n, sum(total)::int v from orders where not draft and stage between 0 and 3 group by stage`,
    sql`select o.no, o.name, o.addr->>'city' city, o.total, o.at, array(select photo from order_items i where i.order_id = o.id order by price desc limit 3) pics, (select sum(qty)::int from order_items i where i.order_id = o.id) pcs from orders o where not draft and stage = 0 order by at limit 6`,
    settings(), payKeys(), mailbox(),
    sql`select (select count(*)::int from products where live and stock < 5) low, (select count(*)::int from problems where status = 'new') problems, (select count(*)::int from reviews where status = 'new') reviews, (select count(*)::int from enquiries where status = 'new') enquiries, (select count(*)::int from outbox where status = 'wait') mails`,
  ])
  const todo: { t: string; s: string; to: string; b: string; i: string }[] = []
  const add = (part: string, ok: unknown, t: string, x: string, to: string, b: string, i: string) => { if (ok && may(me, part)) todo.push({ t, s: x, to, b, i }) }
  add('settings', !pay, 'Connect online payment', 'UPI, cards and net banking start after this', '/admin/settings?t=pay', 'Connect', 'rupee')
  add('settings', !box, 'Connect your mailbox', n.mails ? word(n.mails, 'mail is', 'mails are') + ' waiting to go' : 'So customers get order mails', '/admin/settings?t=mail', 'Connect', 'page')
  add('settings', !set.business.gst, 'Add your GST number', 'It is printed on every bill', '/admin/settings', 'Add', 'page')
  add('problems', n.problems, word(n.problems, 'problem report', 'problem reports') + ' to answer', 'A damaged or wrong piece', '/admin/problems', 'Open', 'clock')
  add('enquiries', n.enquiries, word(n.enquiries, 'new enquiry', 'new enquiries'), 'Wholesale and contact forms', '/admin/enquiries', 'Open', 'chat')
  add('reviews', n.reviews, word(n.reviews, 'new review', 'new reviews') + ' to read', 'Shown on the website after you approve', '/admin/reviews', 'Read', 'tick')
  add('designs', n.low, word(n.low, 'design is', 'designs are') + ' almost sold out', 'Fewer than 5 pieces left', '/admin/designs?f=low', 'See', 'gem')
  return <Dash d={d} sales={sales} name={s.name} range={s.range} labels={s.labels} before={s.before} series={{ visitors: s.of('visitors'), views: s.of('views'), orders: s.of('orders'), sales: s.of('sales') }} people={ppl} online={on}
    funnel={fun} cities={cities} top={top.slice(0, 5).filter((p) => p.opened || p.pieces).map((p) => ({ code: p.code, name: p.name, photo: p.photo, s: `Opened ${p.opened} times`.replace(' 1 times', ' once'), v: word(p.pieces, 'piece', 'pieces') }))}
    stages={STAGES.slice(0, 4).map((t, i) => { const r = stages.find((x) => x.stage === i); return { t: i ? t : 'To pack', n: r?.n || 0, v: inr(r?.v || 0) } })} packs={packs.map((o) => ({ no: o.no, name: o.name, city: o.city, total: o.total, at: o.at.toISOString(), pics: o.pics, pcs: o.pcs }))} todo={todo} />
}
