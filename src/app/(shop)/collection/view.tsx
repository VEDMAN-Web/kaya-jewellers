'use client'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Frame, Ic, None, Pic, Tor } from '@/components/ui'
import { Cards } from '@/components/shop/card'
import { shut, tell, ui } from '@/components/shop/store'
import { bucket, PRICES, word } from '@/lib/words'
import type { Mini } from '@/lib/types'

type F = Record<string, string[]>
const KEYS = ['cat', 'typ', 'occ', 'price', 'tone', 'stone'], STEP = 12
const val = (p: Mini, k: string): string[] => (k === 'price' ? [bucket(p.price)] : k === 'tone' ? p.tone : k === 'stone' ? p.stone : [p[k as 'cat' | 'typ' | 'occ']])
const SORT: Record<string, (a: Mini, b: Mini) => number> = { Featured: (a, b) => a.rank - b.rank, 'Price, low to high': (a, b) => a.price - b.price, 'Price, high to low': (a, b) => b.price - a.price, 'Name, A to Z': (a, b) => a.name.localeCompare(b.name) }
const read = (q: URLSearchParams): F => Object.fromEntries(KEYS.map((k) => [k, q.getAll(k)]))

export function Collection({ all, groups, heads, bar, nav, ask, children }: { all: Mini[]; groups: [string, string, string[]][]; heads: Record<string, { velvet: number; p: string; photos: string[] }>; bar: ReactNode; nav: ReactNode; ask: ReactNode; children: ReactNode }) {
  const params = useSearchParams(), [f, setF] = useState<F>(() => read(params)), [q, setQ] = useState(params.get('q') || ''), [sort, setSort] = useState('Featured'), [lim, setLim] = useState(STEP), [closed, setClosed] = useState<Record<string, boolean>>({ tone: true, stone: true })
  const side = ui.use((s) => s.open === 'side'), top = useRef<HTMLDivElement>(null), mine = useRef('')
  useEffect(() => { const s = params.toString(); if (s !== mine.current) { mine.current = s; setF(read(params)); setQ(params.get('q') || ''); setLim(STEP) } }, [params])

  const w = q.trim().toLowerCase()
  const fits = (p: Mini, skip = '') => (!w || `${p.name} ${p.code} ${p.look} ${p.cat} ${p.typ} ${p.occ}`.toLowerCase().includes(w)) && KEYS.every((k) => k === skip || !f[k].length || val(p, k).some((x) => f[k].includes(x)))
  const hits = useMemo(() => all.filter((p) => fits(p)).sort(SORT[sort]), [all, f, w, sort]) // eslint-disable-line
  const put = (nf: F, nq = q) => {
    setF(nf); setLim(STEP)
    const u = new URLSearchParams(); KEYS.forEach((k) => nf[k].forEach((v) => u.append(k, v))); if (nq.trim()) u.set('q', nq.trim())
    mine.current = u.toString(); history.replaceState(null, '', '/collection' + (mine.current ? '?' + mine.current : ''))
    const n = top.current; if (n && n.getBoundingClientRect().top < 0) window.scrollTo({ top: n.getBoundingClientRect().top + scrollY - 74, behavior: 'smooth' })
  }
  const flip = (k: string, v: string) => { if (!f[k].includes(v)) tell({ kind: 'tap', name: v }); put({ ...f, [k]: f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v] }) }
  const clear = () => { setQ(''); put(Object.fromEntries(KEYS.map((k) => [k, []])), '') }
  const one = f.cat.length === 1 && heads[f.cat[0]] ? f.cat[0] : 'All', head = heads[one], picked = KEYS.flatMap((k) => f[k].map((v) => [k, v])), n = picked.length + (w ? 1 : 0)
  const h1 = one === 'All' ? (f.typ.length === 1 && !f.cat.length ? 'Imitation ' + f.typ[0].toLowerCase() : 'Imitation jewellery collection') : ({ Necklaces: 'Imitation necklace sets', Earrings: 'Imitation earrings and jhumka', Bangles: 'Imitation bangles and kada', Bracelets: 'Imitation bracelets' } as Record<string, string>)[one] || one
  useEffect(() => { const t = top.current?.closest('.T'); if (t) t.className = t.className.replace(/\bv\d\b/, 'v' + head.velvet) }, [head.velvet])

  return <>{bar}<section className="band low"><i className="bg" aria-hidden="true" /><Frame /><header className="w bar">{nav}</header><div className="w bg2"><div className="bt"><nav className="crumb" aria-label="Breadcrumb"><Link href="/">Home</Link><span>Collection</span></nav><div className="sw s0" key={h1}><h1>{h1}</h1></div><p className="j">{head.p}</p></div><div className="trio">{head.photos.map((x) => <span key={x} className="fph"><Pic n={x} sizes="102px" eager /></span>)}</div></div><Tor /></section>
    <main><section className="sec ivory first tight"><div className="w shp" ref={top}>
      <aside className={'side' + (side ? ' open' : '')} aria-label="Filters"><div className="sh"><h2>Filters</h2>{n > 0 && <button className="lk dk" type="button" onClick={clear}>Clear all</button>}<button className="xb" type="button" aria-label="Close filters" onClick={shut}><Ic n="x" /></button></div>
        <div className="sb"><label className="srch"><Ic n="look" /><span className="vh">Search by name or code</span><input type="search" placeholder="Name or code" value={q} onChange={(e) => { setQ(e.target.value); setLim(STEP) }} /></label>
          {groups.map(([k, t, os]) => <div key={k} className={'grp' + (closed[k] ? '' : ' open')}><h3><button type="button" aria-expanded={!closed[k]} onClick={() => setClosed({ ...closed, [k]: !closed[k] })}><span>{t}</span><Ic n="down" /></button></h3><div className="fold"><div>{(k === 'price' ? PRICES.map((x) => x[0]) : os).map((o) => { const c = all.filter((p) => fits(p, k) && val(p, k).includes(o)).length, on = f[k].includes(o); return <button key={o} className={'opt' + (c || on ? '' : ' nil')} type="button" role="checkbox" aria-checked={on} onClick={() => flip(k, o)}><i><Ic n="tick" /></i><span>{o}</span><em>{c}</em></button> })}</div></div></div>)}
          <div className="hlp"><b>Not sure what goes with it?</b><p>Send us a photo of your outfit. We will suggest two or three designs.</p>{ask}</div></div>
        <div className="sf"><button className="btn wine" type="button" onClick={shut}><span>Show {word(hits.length, 'design', 'designs')}</span></button></div></aside>
      <div className="shm"><div className="tb"><button className="btn line dk fbt" type="button" onClick={() => ui.set({ open: 'side' })}><Ic n="filt" /><span>Filters</span>{n > 0 && <b>{n}</b>}</button><p aria-live="polite"><b>{word(hits.length, 'design', 'designs')}</b></p><label className="srt"><span>Sort by</span><select value={sort} onChange={(e) => setSort(e.target.value)}>{Object.keys(SORT).map((s) => <option key={s}>{s}</option>)}</select></label></div>
        {n > 0 && <div className="pks">{picked.map(([k, v]) => <button key={k + v} type="button" aria-label={'Remove filter ' + v} onClick={() => flip(k, v)}><span>{v}</span><Ic n="x" /></button>)}{w && <button type="button" aria-label="Clear search" onClick={() => { setQ(''); put(f, '') }}><span>“{q.trim()}”</span><Ic n="x" /></button>}</div>}
        {!hits.length && <None h="No design matches all of that" p="Remove one filter, or send us a picture and we will try to match it."><button className="btn line dk" type="button" onClick={clear}><span>Clear all filters</span></button></None>}
        <Cards list={hits.slice(0, lim)} cls="g3" eager={3} />
        {hits.length > 0 && <div className="lm"><p>You have seen {Math.min(lim, hits.length)} of {hits.length}</p><i aria-hidden="true"><b style={{ width: Math.min(100, (lim / hits.length) * 100) + '%' }} /></i>{hits.length > lim && <button className="btn line dk" type="button" onClick={() => setLim(lim + STEP)}><span>Show {Math.min(STEP, hits.length - lim)} more</span></button>}</div>}</div>
    </div></section>{children}</main></>
}
