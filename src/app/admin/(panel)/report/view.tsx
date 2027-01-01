'use client'
import { useMemo, useState } from 'react'
import { Bars, Cps, Days, I, Img, num, Panel, Row, share, useTop } from '@/components/admin/kit'
import { inr, word } from '@/lib/words'

type R = { code: string; name: string; typ: string; cat: string; photo: string; stock: number; opened: number; orders: number; pieces: number; sales: number; hearts: number }
const COLS: [keyof R | 'rate', string][] = [['opened', 'Opened'], ['hearts', 'Saved'], ['orders', 'Orders'], ['rate', 'Bought, out of 100'], ['pieces', 'Pieces sold'], ['sales', 'Sales'], ['stock', 'Stock']]
const rate = (r: R) => (r.opened ? (r.orders / r.opened) * 100 : 0), val = (r: R, k: keyof R | 'rate') => (k === 'rate' ? rate(r) : (r[k] as number))
export function Report({ d, rows, miss }: { d: string; rows: R[]; miss: { t: string; n: number }[] }) {
  const [cat, setCat] = useState('All'), [by, setBy] = useState<keyof R | 'rate'>('opened'), [up, setUp] = useState(false)
  useTop('Design report')
  const list = useMemo(() => rows.filter((r) => cat === 'All' || r.cat === cat).sort((a, b) => (val(b, by) - val(a, by)) * (up ? -1 : 1)), [rows, cat, by, up]), top = Math.max(1, ...rows.map((r) => r.opened))
  const best = [...rows].sort((a, b) => b.pieces - a.pieces)[0], seen = [...rows].filter((r) => r.opened > 4 && !r.orders).sort((a, b) => b.opened - a.opened)[0], low = [...rows].filter((r) => r.pieces && r.stock < 5).sort((a, b) => a.stock - b.stock)[0]
  const tips = [best?.pieces && [best, 'Best seller', word(best.pieces, 'piece', 'pieces') + ' sold, ' + inr(best.sales)], seen && [seen, 'Looked at, not bought', `Opened ${seen.opened} times. Check its photos and price`], low && [low, 'Selling and running out', word(low.stock, 'piece', 'pieces') + ' left']].filter(Boolean) as [R, string, string][]
  return <main className="pg"><div className="ro"><Days at={d} base="/admin/report" /><Cps list={['All', ...new Set(rows.map((r) => r.cat))]} at={cat} set={setCat} /><span className="sp" /><a className="b ln" href={'/admin/export/designs?d=' + d}><I n="down" />Download report</a></div>
    {tips.length > 0 && <div className="pn3">{tips.map(([r, k, s]) => <section className="p tip" key={k}><div className="th"><Img n={r.photo} /><span><small>{k}</small><b>{r.name}</b><small>{s}</small></span></div></section>)}</div>}
    <Panel h="How each design is doing" help="Tap a heading to sort by it. Bought, out of 100 means how many orders came from every 100 people who opened the design. Tap a design to edit it."><div className="tw"><table className="ck"><thead><tr><th scope="col" style={{ width: '30%' }}>Design</th>{COLS.map(([k, t]) => <th scope="col" className="n" key={k} aria-sort={by === k ? (up ? 'ascending' : 'descending') : undefined}><button type="button" className={by === k ? (up ? 'on up' : 'on') : ''} onClick={() => (by === k ? setUp(!up) : (setBy(k), setUp(false)))}>{t}</button></th>)}</tr></thead><tbody>{list.map((r) => <Row key={r.code} to={'/admin/designs/' + r.code}><th scope="row"><div className="th"><Img n={r.photo} /><span><b>{r.name}</b><small>{r.code}, {r.typ}</small></span></div></th><td className="n" data-l="Opened"><div className="bn"><i><u style={{ width: (r.opened / top) * 100 + '%' }} /></i>{num(r.opened)}</div></td><td className="n" data-l="Saved">{r.hearts}</td><td className="n" data-l="Orders">{r.orders}</td><td className="n" data-l="Bought, out of 100">{rate(r).toFixed(1)}</td><td className="n" data-l="Pieces sold">{r.pieces}</td><td className="n" data-l="Sales">{inr(r.sales)}</td><td className="n" data-l="Stock">{r.stock}</td></Row>)}</tbody></table></div></Panel>
    {miss.length > 0 && <Panel h="Searched, but not found" help="Words people typed in the search box that gave no result. Good ideas for your next designs."><Bars list={share(miss)} /></Panel>}
  </main>
}
