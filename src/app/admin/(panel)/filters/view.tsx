'use client'
import { useState } from 'react'
import { renameOption, saveSettings } from '../../actions'
import { Bars, Empty, F, I, Img, move, Mv, Panel, share, Tabs, Tg, useEdit } from '@/components/admin/kit'
import type { Settings } from '@/lib/types'

type K = keyof Settings['filters']
type V = { f: Record<K, { t: string; on: boolean; was: string }[]>; c: Settings['collections'] }
const NAMES: Record<K, string> = { cat: 'Categories', typ: 'Styles', occ: 'Made for', tone: 'Metal colour', stone: 'Stones' }
export function Filters({ filters, cols, used, taps }: { filters: Settings['filters']; cols: Settings['collections']; used: Record<string, Record<string, { n: number; a: string }>>; taps: { t: string; n: number }[] }) {
  const [k, setK] = useState<K>('cat'), first: V = { f: Object.fromEntries(Object.entries(filters).map(([g, l]) => [g, l.map((o) => ({ ...o, was: o.t }))])) as V['f'], c: cols }
  const [v, put] = useEdit('Categories and filters', first, async (x) => {
    for (const g of Object.keys(x.f) as K[]) { const names = x.f[g].map((o) => o.t.trim().toLowerCase()); if (names.some((t) => !t)) return { error: 'Every option needs a name.' }; if (new Set(names).size < names.length) return { error: `Two options in ${NAMES[g]} have the same name.` } }
    const c = { ...x.c }
    for (const g of Object.keys(x.f) as K[]) for (const o of x.f[g]) if (o.was && o.was !== o.t.trim()) { const r = await renameOption(g, o.was, o.t); if (r.error) return r; if (g === 'cat' && c[o.was]) { c[o.t.trim()] = c[o.was]; delete c[o.was] } }
    for (const o of x.f.cat) c[o.t.trim()] ||= { ...c.All, p: '' }
    return saveSettings({ filters: Object.fromEntries(Object.entries(x.f).map(([g, l]) => [g, l.map((o) => ({ t: o.t.trim(), on: o.on }))])), collections: c })
  })
  const list = v.f[k], set = (l: V['f'][K]) => put((o) => ({ ...o, f: { ...o.f, [k]: l } })), n = (t: string) => used[k][t]?.n || 0
  return <main className="pg"><Tabs at={k} set={(x) => setK(x as K)} list={(Object.keys(NAMES) as K[]).map((g) => [g, NAMES[g], v.f[g].length])} />
    <div className="pn2"><div className="st"><Panel h={NAMES[k]} help="These are the filters on the left of your Collection page. Use the arrows to change the order, or type to change a name. The designs change with it." right={<button className="b ln sm" type="button" onClick={() => set([...list, { t: 'New option', on: true, was: '' }])}><I n="plus" />Add one</button>}><ul className="pb fl">{list.map((o, i) => <li key={i}><Mv i={i} n={list.length} go={(d) => set(move(list, i, d))} /><Img n={used[k][o.was]?.a} /><input type="text" aria-label="Name" value={o.t} maxLength={60} onChange={(e) => set(list.map((x, j) => (j === i ? { ...x, t: e.target.value } : x)))} /><span className="mu nw">{n(o.was)} {n(o.was) === 1 ? 'design' : 'designs'}</span><Tg on={o.on} l={'Show ' + o.t} set={() => set(list.map((x, j) => (j === i ? { ...x, on: !x.on } : x)))} /><button className="ib" type="button" aria-label={'Delete ' + o.t} disabled={n(o.was) > 0} title={n(o.was) ? 'Move its designs to another option first' : 'Delete'} onClick={() => set(list.filter((_, j) => j !== i))}><I n="bin" /></button></li>)}</ul></Panel>
      {k === 'cat' && <Panel h="Words on top of each category" help="People and Google read these words at the top of the Collection page."><div className="pb fs">{['All', ...list.map((o) => o.was).filter((t) => t && v.c[t])].map((t) => <F area key={t} l={t === 'All' ? 'All jewellery' : t} hint={v.c[t].p.length + ' letters'} v={v.c[t].p} set={(p) => put((o) => ({ ...o, c: { ...o.c, [t]: { ...o.c[t], p } } }))} />)}</div></Panel>}</div>
      <section className="p"><div className="ph"><h2>How customers see it</h2></div><div className="pb"><div className="fv"><b>{NAMES[k]}</b><ul>{list.filter((o) => o.on && n(o.was)).map((o) => <li key={o.was}><i /><span>{o.t}</span><em>{n(o.was)}</em></li>)}</ul></div></div><div className="ph"><h2>Filters people use most</h2></div>{taps.length ? <Bars cls="gd" list={share(taps).map((x) => ({ ...x, s: undefined }))} /> : <Empty h="Nothing yet" p="This fills up when people use the filters." />}</section></div></main>
}
