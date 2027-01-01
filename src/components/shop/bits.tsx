'use client'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { Ic, Orn, Pic, Wd } from '../ui'
import { inr } from '@/lib/words'
import type { Mini, QA } from '@/lib/types'
import { AddBtn, Cards, link } from './card'
import { shop } from './store'

export function Faq({ list, first = 0 }: { list: QA[]; first?: number }) {
  const [at, setAt] = useState(first)
  return <div className="faq rv">{list.map(([a, b], i) => <div key={a} className={'fi' + (at === i ? ' open' : '')}><h3><button type="button" aria-expanded={at === i} onClick={() => setAt(at === i ? -1 : i)}><span>{a}</span><Ic n="plus" /></button></h3><div className="fold"><div><p className="j">{b}</p></div></div></div>)}</div>
}

type Slide = { code: string; slug: string; name: string; price: number; photo: string; velvet: number }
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
export function Hero({ slides, secs, head, text, bar }: { slides: Slide[]; secs: number; head: string; text: string; bar: React.ReactNode }) {
  const [at, setAt] = useState(0), box = useRef<HTMLElement>(null), over = useRef(false), held = useRef(false), moved = useRef(false), n = slides.length, now = slides[at]
  const turn = (d: number, auto = false) => { if (!auto) held.current = true; if (Math.abs(d) === 1 && !auto) moved.current = true; setAt((a) => (a + d + n) % n) }
  useEffect(() => {
    if (n < 2 || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let seen = true
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting }, { threshold: 0.3 })
    io.observe(box.current!)
    const t = setInterval(() => { if (seen && !document.hidden && !over.current && !held.current) turn(1, true) }, Math.max(4, secs) * 1000)
    return () => { clearInterval(t); io.disconnect() }
  }, [n, secs])
  useEffect(() => { box.current?.closest('.T')?.classList.forEach((c, _, l) => /^v\d$/.test(c) && l.remove(c)); box.current?.closest('.T')?.classList.add('v' + now.velvet) }, [now.velvet])
  const swipe = useSwipe(() => turn(1), () => turn(-1))
  return <section className="hero swipe" ref={box} onMouseEnter={() => { over.current = true }} onMouseLeave={() => { over.current = false }} {...swipe}>
    {[...new Set(slides.map((s) => s.velvet))].map((v) => <i key={v} className={`bg v${v}` + (v === now.velvet ? ' on' : '')} aria-hidden="true" />)}
    {bar}
    <div className="w hg"><div className="ht"><Wd as="h1" t={head} /><p className="j">{text}</p><div className="acts"><Link className="btn gold" href="/collection"><span>Shop all designs</span></Link><Link className="lk" href="/collection?occ=Bridal">See bridal sets</Link></div></div>
      <div className="hs"><div className="arcs">{slides.map((s, i) => { const k = (i - at + n) % n, p = k === 0 ? 0 : k === 1 ? 1 : k === n - 1 ? 3 : 2; return <button key={s.code} type="button" className={'arc p' + p} tabIndex={p === 2 ? -1 : 0} aria-label={(k ? 'Show ' : 'Now showing ') + s.name} onClick={() => k && turn(p === 3 ? -1 : k)}><span><Pic n={s.photo} alt={s.name} sizes="(max-width: 920px) 174px, 250px" eager={i < 2} /></span></button> })}</div>
        <div className="capt"><button className="ar" type="button" aria-label="Previous set" onClick={() => turn(-1)}><Ic n="left" /></button><div className={'sw s' + (at % 2)} key={at}><h2><Link href={link(now)}>{now.name}</Link></h2><p>{inr(now.price)}</p></div><button className="ar" type="button" aria-label="Next set" onClick={() => turn(1)}><Ic n="right" /></button></div></div></div>
  </section>
}

export function Tabs({ sets }: { sets: { t: string; list: Mini[] }[] }) {
  const [at, setAt] = useState(0), s = sets[at]
  if (!s) return null
  return <><div className="chips rv" role="group" aria-label="Choose an occasion">{sets.map((x, i) => <button key={x.t} className="chip" type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{x.t}</button>)}</div>
    <div className="sw s0" key={at}><Cards list={s.list} cls="h8" /></div>
    <div className="more rv"><Link className="btn line dk" href={'/collection?occ=' + encodeURIComponent(s.t)}><span>See all {s.t.toLowerCase()} designs</span></Link></div></>
}

type Part = [string, string, string, number, number, number]
export function BridalBox({ p, parts, h, text }: { p: Mini; parts: Part[]; h: string; text: string }) {
  const [on, setOn] = useState(''), pt = parts.find((x) => x[0] === on), z = pt ? pt[5] : 1, cl = (v: number) => Math.min(0, Math.max(100 - 100 * z, 50 - z * v))
  const pick = (k: string) => setOn(on === k ? '' : k)
  return <section className="sec mid box"><div className="w bx"><div className="bph rv"><div className="zm" style={{ transform: `translate(${pt ? cl(pt[3]) : 0}%, ${pt ? cl(pt[4]) : 0}%) scale(${z})` }}><Pic n="box13" alt="Elephant pendant bridal set with necklace, earrings, ring, kada and bracelet watch on emerald velvet" sizes="(max-width: 920px) 90vw, 880px" />
    {parts.map((x) => <button key={x[0]} type="button" className={'hot' + (on ? (on === x[0] ? ' me' : ' off') : '')} style={{ left: x[3] + '%', top: x[4] + '%', '--z': (1 / z).toFixed(3) }} aria-label={'Look closer at the ' + x[1].toLowerCase()} onClick={() => pick(x[0])}><i /></button>)}</div></div>
    <div className="bi"><Wd t={h} /><Orn /><p className="j rv">{text}</p><ul className="pl rv">{parts.map((x) => <li key={x[0]}><button type="button" aria-pressed={on === x[0]} onClick={() => pick(x[0])}><b>{x[1]}</b><span>{x[2]}</span></button></li>)}</ul><div className="acts rv"><AddBtn p={p} cls="btn gold" /><Link className="lk dk" href={link(p)}>View this set</Link><span className="bpr">{inr(p.price)}</span></div></div></div></section>
}

/** Designs this visitor opened before. Kept only in their browser. */
export function Seen({ now, skip }: { now?: string; skip: string[] }) {
  const key = shop.use((s) => s.seen.filter((c) => c !== now && !skip.includes(c)).slice(0, 4).join()), [list, setList] = useState<Mini[]>([])
  useEffect(() => { if (key) fetch('/api/search?codes=' + key).then((r) => r.json()).then((r) => setList(key.split(',').map((c) => r.list.find((p: Mini) => p.code === c)).filter(Boolean))).catch(() => {}) }, [key])
  return list.length ? <section className="sec ivory"><div className="w"><div className="hd"><Wd t="You looked at these" /><Orn /></div><Cards list={list} /></div></section> : null
}
