import { guard } from '@/lib/guard'
import { bounce, fresh, group, heat, now, online, people, series, span, stay } from '@/lib/stats'
import { Visitors } from './view'

const NAMES: Record<string, string> = { '/': 'Home', '/collection': 'Collection', '/cart': 'Cart', '/checkout': 'Checkout', '/wholesale': 'Wholesale', '/about': 'About', '/contact': 'Contact', '/signin': 'Sign in', '/account': 'My account', '/track': 'Track an order' }
const nameOf = (p: string) => NAMES[p] || (p.startsWith('/design/') ? p.slice(8).replace(/-kj-\w+$/, '').replace(/-/g, ' ').replace(/^./, (c) => c.toUpperCase()) : p.startsWith('/policy/') ? 'Policies' : p.startsWith('/order/') ? 'One order' : p)
export default async function Page({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  await guard('visitors')
  const d = span((await searchParams).d), [s, p, on, live, city, src, dev, pages, nb, h, b, t] = await Promise.all([series(d), people(d), online(), now(), group(d, 'city', 8), group(d, 'src', 8), group(d, 'device', 3), group(d, 'path', 60), fresh(d), heat(d), bounce(d), stay(d)])
  const merged = new Map<string, number>()
  for (const r of pages) merged.set(nameOf(r.t), (merged.get(nameOf(r.t)) || 0) + r.n)
  return <Visitors d={d} range={s.range} name={s.name} labels={s.labels} before={s.before} m={{ t: 'Visitors', ...s.of('visitors') }} views={s.of('views')} people={p} online={on} live={live.map((l) => ({ ...l, path: nameOf(l.path) }))} city={city} src={src} dev={dev} pages={[...merged].map(([t1, n]) => ({ t: t1, n })).sort((x, y) => y.n - x.n).slice(0, 8)} nb={nb} heat={h} one={b.n ? Math.round((b.one / b.n) * 100) : 0} deep={b.pages} stay={t} />
}
