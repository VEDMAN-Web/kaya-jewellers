'use client'
import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Ic, Pic, Wd } from '../ui'
import { inr } from '@/lib/words'
import type { Mini, QA } from '@/lib/types'
import { AddBtn, Cards, link } from './card'
import { shop } from './store'

export function Faq({ list, first = 0 }: { list: QA[]; first?: number }) {
  const [at, setAt] = useState(first)
  return <div className="faq rv">{list.map(([a, b], i) => <div key={a} className={'fi' + (at === i ? ' open' : '')}><h3><button type="button" aria-expanded={at === i} onClick={() => setAt(at === i ? -1 : i)}><span>{a}</span><Ic n="plus" /></button></h3><div className="fold"><div><p className="j">{b}</p></div></div></div>)}</div>
}

type Slide = { code: string; slug: string; name: string; price: number; photo: string; velvet: number; two: boolean }
/** Sideways drag without blocking up and down scrolling. */
export function useSwipe(next: () => void, prev: () => void) {
  const x = useRef<number | null>(null), dx = useRef(0)
  const end = () => { if (x.current === null) return; x.current = null; if (dx.current < -44) next(); else if (dx.current > 44) prev(); dx.current = 0 }
  return {
    onPointerDown: (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest('a,button:not(.arc)')) return; x.current = e.clientX; dx.current = 0 },
    onPointerMove: (e: React.PointerEvent) => { if (x.current !== null) dx.current = e.clientX - x.current },
    onPointerUp: end, onPointerLeave: end, onPointerCancel: () => { x.current = null },
  }
}
const MOVE = 1050
/** Folds of velvet. One is open, three wait beside it, and the rest are out of sight. Only transforms move, so it stays smooth. */
export function Hero({ slides, secs, head, text, bar }: { slides: Slide[]; secs: number; head: string; text: string; bar: React.ReactNode }) {
  const list = useMemo(() => { let l = slides; while (l.length < 5) l = l.concat(slides); return l }, [slides])
  const [s, set] = useState<{ at: number; under: number[]; still: number[] }>({ at: 0, under: [], still: [] }), box = useRef<HTMLElement>(null), over = useRef(false), held = useRef(false), busy = useRef(0), n = list.length, now = list[s.at]
  const turn = (d: number, auto = false) => {
    if (busy.current || n < 2) return
    if (!auto) held.current = true
    const to = (s.at + d + n) % n
    busy.current = window.setTimeout(() => { busy.current = 0; set((x) => ({ at: x.at, under: [], still: x.under })) }, MOVE + 40)
    if (d > 0) return set({ at: to, under: Array.from({ length: d }, (_, i) => (s.at + i) % n), still: [] })
    set({ at: s.at, under: [to], still: [to] })
    requestAnimationFrame(() => requestAnimationFrame(() => set({ at: to, under: [], still: [] })))
  }
  const go = useRef(turn); go.current = turn
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let seen = true
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }, { threshold: 0.3 })
    io.observe(box.current!)
    const t = setInterval(() => { if (seen && !document.hidden && !over.current && !held.current) go.current(1, true) }, Math.max(4, secs) * 1000)
    return () => { clearInterval(t); io.disconnect() }
  }, [secs])
  useEffect(() => () => clearTimeout(busy.current), [])
  const swipe = useSwipe(() => turn(1), () => turn(-1))
  return <section className="hero swipe" ref={box} onMouseEnter={() => { over.current = true }} onMouseLeave={() => { over.current = false }} {...swipe}>
    {[...new Set(list.map((x) => x.velvet))].map((v) => <i key={v} className={`bg v${v}` + (v === now.velvet ? ' on' : '')} aria-hidden="true" />)}
    <div className="fos">{list.map((x, i) => {
      const k = (i - s.at + n) % n, c = s.under.includes(i) ? 'un' : k < 4 ? 'k' + k : 'of'
      return <button key={i} type="button" className={'fo arc ' + c + (s.still.includes(i) ? ' still' : '') + (x.two ? ' two' : '')} tabIndex={k && k < 4 ? 0 : -1} aria-hidden={k > 3} aria-label={(k ? 'Show ' : 'Now showing ') + x.name} onClick={() => k && k < 4 && turn(k)}><Pic n={x.photo} alt={x.name} sizes="(max-width: 920px) 82vw, 660px" eager={i < 2} /></button>
    })}</div>
    {bar}
    <div className="w hg"><div className="ht"><Wd as="h1" t={head} /><p className="j">{text}</p><div className="acts"><Link className="btn gold" href="/collection"><span>Shop all designs</span></Link><Link className="lk" href="/collection?occ=Bridal">See bridal sets</Link></div></div></div>
    <div className="capt"><div className="sw" key={s.at}><h2><Link href={link(now)}>{now.name}</Link></h2><p>{inr(now.price)}</p></div><div className="ars"><button className="ar" type="button" aria-label="Previous set" onClick={() => turn(-1)}><Ic n="left" /></button><button className="ar" type="button" aria-label="Next set" onClick={() => turn(1)}><Ic n="right" /></button></div></div>
  </section>
}

export function Tabs({ sets, head }: { sets: { t: string; list: Mini[] }[]; head: React.ReactNode }) {
  const [at, setAt] = useState(0), s = sets[at]
  if (!s) return null
  return <><div className="hdr">{head}<div className="tx rv" role="group" aria-label="Choose an occasion">{sets.map((x, i) => <button key={x.t} className="chip" type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{x.t}</button>)}</div></div>
    <div className="sw s0" key={at}><Cards list={s.list} cls="h8" /></div>
    <div className="more rv"><Link className="btn line" href={'/collection?occ=' + encodeURIComponent(s.t)}><span>See all {s.t.toLowerCase()} designs</span></Link></div></>
}

type Part = [string, string, string, number, number, number]
export function BridalBox({ p, parts, h, text }: { p: Mini; parts: Part[]; h: string; text: string }) {
  const [on, setOn] = useState(''), pt = parts.find((x) => x[0] === on), z = pt ? pt[5] : 1, cl = (v: number) => Math.min(0, Math.max(100 - 100 * z, 50 - z * v))
  const pick = (k: string) => setOn(on === k ? '' : k)
  return <section className="sec box"><div className="w bx"><div className="bph rv"><div className="zm" style={{ transform: `translate(${pt ? cl(pt[3]) : 0}%, ${pt ? cl(pt[4]) : 0}%) scale(${z})` }}><Pic n="box13" alt="Elephant pendant bridal set with necklace, earrings, ring, kada and bracelet watch on emerald velvet" sizes="(max-width: 920px) 90vw, 880px" />
    {parts.map((x) => <button key={x[0]} type="button" className={'hot' + (on ? (on === x[0] ? ' me' : ' off') : '')} style={{ left: x[3] + '%', top: x[4] + '%', '--z': (1 / z).toFixed(3) }} aria-label={'Look closer at the ' + x[1].toLowerCase()} onClick={() => pick(x[0])}><i /></button>)}</div></div>
    <div className="bi"><Wd t={h} /><p className="j rv">{text}</p><ul className="pl rv">{parts.map((x) => <li key={x[0]}><button type="button" aria-pressed={on === x[0]} onClick={() => pick(x[0])}><b>{x[1]}</b><span>{x[2]}</span></button></li>)}</ul><div className="acts rv"><AddBtn p={p} cls="btn gold" /><Link className="lk" href={link(p)}>View this set</Link><span className="bpr">{inr(p.price)}</span></div></div></div></section>
}

/** Designs this visitor opened before. Kept only in their browser. */
export function Seen({ now, skip }: { now?: string; skip: string[] }) {
  const key = shop.use((s) => s.seen.filter((c) => c !== now && !skip.includes(c)).slice(0, 4).join()), [list, setList] = useState<Mini[]>([])
  useEffect(() => { if (key) fetch('/api/search?codes=' + key).then((r) => r.json()).then((r) => setList(key.split(',').map((c) => r.list.find((p: Mini) => p.code === c)).filter(Boolean))).catch(() => {}) }, [key])
  return list.length ? <section className="sec"><div className="w"><div className="hd"><Wd t="You looked at these" /></div><Cards list={list} /></div></section> : null
}
