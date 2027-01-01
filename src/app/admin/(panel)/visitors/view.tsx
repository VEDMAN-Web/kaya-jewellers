'use client'
import { Bars, Chart, CityBy, Days, Delta, Empty, I, num, Panel, share, useTop, type Measure } from '@/components/admin/kit'
import { useLive } from '@/components/admin/shell'

const sum = (a: number[]) => a.reduce((t, x) => t + x, 0), DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], hr = (h: number) => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM')
type R = { t: string; n: number }
function Mix({ rows, label }: { rows: [string, number, string][]; label: string }) {
  const all = sum(rows.map((r) => r[1])) || 1, pc = (n: number) => Math.round((n / all) * 100)
  return <div className="pb"><div className="mix" role="img" aria-label={label + ': ' + rows.map((r) => `${r[0]} ${pc(r[1])} percent`).join(', ')}>{rows.filter((r) => r[1]).map((r) => <i key={r[0]} className={r[2]} style={{ width: (r[1] / all) * 100 + '%' }} />)}</div><ul className="mxk">{rows.map((r) => <li key={r[0]}><i className={r[2]} />{r[0]}<span>{pc(r[1])}%</span></li>)}</ul></div>
}
export function Visitors(p: { d: string; range: string; name: string; labels: string[]; before: string[]; m: Measure; views: { a: number[]; b: number[] }; people: { a: number; b: number }; online: number; live: { sid: string; path: string; device: string; city: string; m: number }[]; city: R[]; src: R[]; dev: R[]; pages: R[]; nb: { a: number; b: number }; heat: { d: number; h: number; n: number }[]; one: number; deep: number; stay: number }) {
  const on = useLive(p.online), top = Math.max(1, ...p.heat.map((x) => x.n)), dv = (t: string) => p.dev.find((x) => x.t === t)?.n || 0, v = { a: sum(p.views.a), b: sum(p.views.b) }
  useTop('Visitors')
  const kp: [string, string, { a: number; b: number } | null][] = [['Visitors', num(p.people.a), p.people], ['Page views', num(v.a), v], ['Pages by each person', p.deep.toFixed(1), null], ['Time on the site', p.stay >= 60 ? Math.floor(p.stay / 60) + ' min ' + (p.stay % 60) + ' s' : p.stay + ' s', null], ['Left after one page', p.one + '%', null]]
  return <main className="pg"><div className="ro"><Days at={p.d} base="/admin/visitors" /><span className="mu">{p.range}</span></div>
    <section className="p kp k5" aria-label="Visitor numbers">{kp.map(([t, x, c]) => <div key={t}><h3>{t}</h3><p className="nb"><span>{x}</span>{c && <Delta {...c} />}</p></div>)}</section>
    <div className="pn2 eq"><Panel h={p.d === '1' ? 'Visitors by hour' : 'Visitors each day'}><Chart m={p.m} labels={p.labels} before={p.before} name={p.name} /></Panel>
      <Panel h={<span className="hd1"><i className="dot" />On the site now</span>} help="Each line is one person. You see the page they are on, their city and how long they have been there. You never see their name or number." hr right={<b>{num(on)}</b>}>{p.live.length ? <ul className="pb ls">{p.live.slice(0, 7).map((x) => <li key={x.sid}><I n={x.device === 'Phone' ? 'phone' : 'pc'} s={false} /><span><b>{x.path}</b><small>{x.city || 'City not known'}</small></span><small className="nw">{x.m < 1 ? 'just now' : x.m + ' min'}</small></li>)}</ul> : <Empty h="Nobody right now" p="Open your website in another tab and watch this change." />}</Panel></div>
    <div className="pn3"><Panel h="Visitors by city" help="Worked out from the internet connection. It is close, not exact."><Bars cls="bl" list={share(p.city)} /><CityBy /></Panel><Panel h="How they found you" help="What people used to reach you. WhatsApp means somebody shared your website in a chat."><Bars list={share(p.src)} /></Panel>
      <Panel h="Phone or computer">{p.people.a ? <><Mix label="Device" rows={[['Phone', dv('Phone'), 'm1'], ['Computer', dv('Computer'), 'm2'], ['Tablet', dv('Tablet'), 'm3']]} /><div className="ph"><h2>New or coming back</h2></div><Mix label="Visits" rows={[['First visit', p.nb.a, 'm4'], ['Came back', p.nb.b, 'm2']]} /></> : <Empty h="Nothing to show yet" p="This fills up as people visit the website." />}</Panel></div>
    <div className="pn2 ev eq"><Panel h="Busiest hours" help="Dark boxes are the busy hours. Post on Instagram or send new designs just before them."><div className="pb tw"><div className="hm"><span />{Array.from({ length: 12 }, (_, i) => <span className="hx" key={i}>{hr(i * 2)}</span>)}{DAY.map((t, d) => [<span key={t}>{t}</span>, ...Array.from({ length: 12 }, (_, h) => { const n = p.heat.find((x) => x.d === d + 1 && x.h === h)?.n || 0; return <i key={t + h} className={'h' + (n ? Math.min(5, Math.ceil((n / top) * 5)) : 0)} data-t={`${t} ${hr(h * 2)}: ${n}`} /> })])}</div></div></Panel><Panel h="Pages they open"><Bars cls="gr" list={share(p.pages)} /></Panel></div>
  </main>
}
