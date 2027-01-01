'use client'
import { useState } from 'react'
import { saveGoogle } from '../../more'
import { F, num, Panel, useEdit, toOne } from '@/components/admin/kit'

type R = { k: string; n: string; u: string; code: string; t: string; d: string }
const state = (r: R): [string, string] => (!r.t || !r.d ? ['Empty', 'a'] : r.t.length > 62 ? ['Title is long', 'g'] : r.d.length > 165 ? ['Text is long', 'g'] : r.d.length < 70 ? ['Text is short', 'g'] : ['Ready', 'e'])
export function Google({ rows, site }: { rows: R[]; site: string }) {
  const [v, put] = useEdit('Google listing', rows, (x) => saveGoogle(x.filter((r, i) => r.t !== rows[i].t || r.d !== rows[i].d).map((r) => ({ k: r.k, code: r.code, t: r.t, d: r.d })))), [k, setK] = useState(rows[0].k), r = v.find((x) => x.k === k)!, set = (x: Partial<R>) => put((o) => o.map((y) => (y.k === k ? { ...y, ...x } : y)))
  const ok = v.filter((x) => state(x)[1] === 'e').length
  return <main className="pg"><section className="p kp k4">{[['Pages on Google', num(v.length)], ['Ready', num(ok)], ['Need a look', num(v.length - ok)], ['Site map', 'On']].map(([t, n]) => <div key={t}><h3>{t}</h3><p className="nb"><span>{n}</span></p></div>)}</section>
    <div className="pn2"><Panel h="Every page on Google" help="Each row is one page of your website. Green means it is ready. Tap a row to fix the words."><div className="tw"><table className="ck"><thead><tr><th scope="col" style={{ width: '26%' }}>Page</th><th scope="col" style={{ width: '42%' }}>Google title</th><th scope="col" style={{ width: '14%' }}>Length</th><th scope="col" style={{ width: '18%' }}>Status</th></tr></thead><tbody>{v.map((x) => { const [t, c] = state(x), n = x.t.length; return <tr key={x.k} className={x.k === k ? 'on' : ''} tabIndex={0} onClick={() => { setK(x.k); toOne() }} onKeyDown={(e) => e.key === 'Enter' && setK(x.k)}><th scope="row"><b>{x.n}</b></th><td data-l="Google title">{x.t}</td><td data-l="Length"><div className="pr"><i><u className={n > 62 ? 'lng' : ''} style={{ width: Math.min(100, (n / 60) * 100) + '%' }} /></i><small>{n} of 60</small></div></td><td data-l="Status"><span className={'ct ' + c}>{t}</span></td></tr> })}</tbody></table></div></Panel>
      <div id="one" className="stk"><Panel h={r.n}><div className="pb fs"><div className="goo"><small>{site}{r.u}</small><b>{r.t}</b><p>{r.d.slice(0, 165)}</p></div><F l="Google title" hint={r.t.length + ' of 60'} v={r.t} set={(t) => set({ t })} maxLength={120} /><F area t3 l="Google description" hint={r.d.length + ' of 155'} v={r.d} set={(d) => set({ d })} /></div></Panel></div></div></main>
}
