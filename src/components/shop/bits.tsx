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
/** Where a card stands when it is `o` places from the middle. Percentages are of the card itself, so one rule fits every screen. */
const X = (a: number) => 106 * a - 6.6 * a * a, S = (a: number) => 1 - 0.148 * a + 0.0067 * a * a
const near = (i: number, p: number, n: number) => ((((i - p + n / 2) % n) + n) % n) - n / 2
const pose = (o: number, n: number) => {
  const a = Math.abs(o), d = Math.sign(o)
  return { transform: `translateX(${(d * X(a) - 50).toFixed(2)}%) perspective(900px) rotateY(${(-d * Math.min(a, 2) * 7).toFixed(2)}deg) scale(${S(a).toFixed(4)})`, opacity: +Math.max(0, Math.min(1 - a * 0.13, n - 2 * a)).toFixed(3), zIndex: 50 - Math.round(a * 5) }
}
/** A ring of small photos that follows the finger and settles like a spring. Only transform and opacity change, so it stays smooth. */
export function Hero({ slides, secs, head, text, bar }: { slides: Slide[]; secs: number; head: string; text: string; bar: React.ReactNode }) {
  const list = useMemo(() => { let l = slides; while (l.length < 7) l = l.concat(slides); return l }, [slides]), n = list.length
  const [at, setAt] = useState(0), now = list[at], box = useRef<HTMLElement>(null), ring = useRef<HTMLDivElement>(null)
  const m = useRef({ p: 0, v: 0, to: 0, f: 0, t: 0, x: 0, from: 0, down: false, moved: false })
  const draw = () => {
    const { p } = m.current
    ;[...ring.current!.children].forEach((el, i) => Object.assign((el as HTMLElement).style, pose(near(i, p, n), n)))
    setAt(((Math.round(p) % n) + n) % n)
  }
  const tick = (t: number) => {
    const s = m.current, dt = Math.min(0.032, (t - s.t) / 1000 || 0.016)
    s.t = t
    for (let k = 0; k < 2; k++) { s.v += ((s.to - s.p) * 38 - s.v * 11.4) * (dt / 2); s.p += s.v * (dt / 2) }
    const end = Math.abs(s.to - s.p) < 0.0008 && Math.abs(s.v) < 0.004
    if (end) { s.p = s.to; s.v = 0 }
    draw()
    s.f = end ? 0 : requestAnimationFrame(tick)
  }
  const go = (to: number) => { const s = m.current; s.to = to; if (!s.f) { s.t = performance.now(); s.f = requestAnimationFrame(tick) } }
  const turn = (d: number) => go(Math.round(m.current.to) + d)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => box.current?.classList.toggle('off', !e.isIntersecting), { threshold: 0.3 })
    io.observe(box.current!)
    return () => { io.disconnect(); cancelAnimationFrame(m.current.f); m.current.f = 0 }
  }, [])
  const wide = () => (ring.current!.firstElementChild as HTMLElement).offsetWidth
  const drag = {
    onPointerDown: (e: React.PointerEvent) => { const s = m.current; if (e.button) return; s.down = true; s.moved = false; s.x = e.clientX; s.from = s.p; s.t = e.timeStamp },
    onPointerMove: (e: React.PointerEvent) => {
      const s = m.current, dx = e.clientX - s.x
      if (!s.down || (!s.moved && Math.abs(dx) < 6)) return
      if (!s.moved) { s.moved = true; cancelAnimationFrame(s.f); s.f = 0; ring.current!.setPointerCapture(e.pointerId); box.current!.classList.add('held') }
      const p = s.from - dx / wide(), dt = Math.max(1, e.timeStamp - s.t) / 1000
      s.v = s.v * 0.6 + ((p - s.p) / dt) * 0.4; s.p = s.to = p; s.t = e.timeStamp
      draw()
    },
    onPointerUp: () => lift(), onPointerCancel: () => lift(),
    onClickCapture: (e: React.MouseEvent) => { if (m.current.moved) { e.preventDefault(); e.stopPropagation(); m.current.moved = false } },
  }
  const lift = () => { const s = m.current; if (!s.down) return; s.down = false; if (!s.moved) return; box.current!.classList.remove('held'); s.v = Math.max(-9, Math.min(9, s.v)); go(Math.round(s.p + Math.max(-0.49, Math.min(0.49, s.v * 0.16)))) }
  return <section className="hero" ref={box}>
    {[...new Set(list.map((x) => x.velvet))].map((v) => <i key={v} className={`bg v${v}` + (v === now.velvet ? ' on' : '')} aria-hidden="true" />)}
    {bar}
    <div className="w ht"><Wd as="h1" t={head} />{text && <p>{text}</p>}</div>
    <div className="stg"><div className="rng" ref={ring} {...drag}>{list.map((x, i) => {
      const o = near(i, 0, n), a = Math.abs(o)
      return <Link key={i} href={link(x)} className={'rk' + (i === at ? ' on' : '')} style={pose(o, n)} tabIndex={i === at ? 0 : -1} aria-label={(i === at ? 'See ' : 'Show ') + x.name} draggable={false} onClick={(e) => { const d = Math.round(near(i, m.current.p, n)); if (d) { e.preventDefault(); e.stopPropagation(); turn(d) } }}><span style={{ '--f': ((-Math.sign(o) * X(a)) / S(a)).toFixed(1) + '%', '--a': a }}><Pic n={x.photo} alt={x.name} sizes="(max-width: 920px) 210px, 290px" eager={a < 3} /></span></Link>
    })}</div>
      <p className="pill"><Link href={link(now)} key={at}><b>{now.name}</b><span>{inr(now.price)}</span></Link></p></div>
    <div className="ctl"><button className="ar" type="button" aria-label="Previous set" onClick={() => turn(-1)}><Ic n="left" /></button><Link className="btn gold" href="/collection"><span>Shop all designs</span></Link><button className="ar nx1" type="button" aria-label="Next set" onClick={() => turn(1)}><svg className="pg" key={at} viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="21" pathLength="1" style={{ animationDuration: Math.max(4, secs) + 's' }} onAnimationEnd={() => turn(1)} /></svg><Ic n="right" /></button></div>
  </section>
}

/** Photos that drift past slowly. The second half is a copy, so the run never ends. */
export function Ribbon({ list }: { list: { href: string; photo: string; name: string }[] }) {
  return <div className="rib rv"><ul>{[0, 1, 2, 3, 4, 5].flatMap((k) => list.map((x) => <li key={k + x.href} aria-hidden={k > 0}><Link href={x.href} tabIndex={k ? -1 : undefined}><span className="ph"><Pic n={x.photo} alt={k ? '' : x.name + ' worn'} sizes="190px" /></span><b>{x.name}</b></Link></li>))}</ul></div>
}

/** Small tabs for the long parts of a product page. Every part stays in the page for search engines. */
export function Info({ tabs }: { tabs: [string, React.ReactNode][] }) {
  const [at, setAt] = useState(0)
  return <div className="inf"><div className="tx" role="tablist" aria-label="About this design">{tabs.map(([t], i) => <button key={t} id={'t' + i} className="chip" type="button" role="tab" aria-selected={i === at} aria-pressed={i === at} aria-controls={'p' + i} onClick={() => setAt(i)}>{t}</button>)}</div>
    {tabs.map(([t, x], i) => <div key={t} id={'p' + i} role="tabpanel" aria-labelledby={'t' + i} hidden={i !== at} className="sw">{x}</div>)}</div>
}

/** One row of designs that slides sideways. */
export function Rail({ list }: { list: Mini[] }) {
  const box = useRef<HTMLDivElement>(null), [end, setEnd] = useState([true, false])
  const look = () => { const u = box.current?.querySelector('ul'); if (u) setEnd([u.scrollLeft < 8, u.scrollLeft > u.scrollWidth - u.clientWidth - 8]) }
  useEffect(look, [list])
  const go = (d: number) => { const u = box.current!.querySelector('ul')!; u.scrollBy({ left: d * u.clientWidth * 0.8, behavior: 'smooth' }) }
  return <div className="rail" ref={box} onScrollCapture={look}><Cards list={list} cls="row" />
    {[-1, 1].map((d, i) => <button key={d} className={'ar' + (i ? ' rt' : ' lt')} type="button" disabled={end[i]} aria-label={i ? 'More designs' : 'Designs before'} onClick={() => go(d)}><Ic n={i ? 'right' : 'left'} /></button>)}</div>
}

export function Tabs({ sets, head }: { sets: { t: string; list: Mini[] }[]; head: React.ReactNode }) {
  const [at, setAt] = useState(0), s = sets[at]
  if (!s) return null
  return <><div className="hdr">{head}<div className="tx rv" role="group" aria-label="Choose an occasion">{sets.map((x, i) => <button key={x.t} className="chip" type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{x.t}</button>)}<Link className="lk" href={'/collection?occ=' + encodeURIComponent(s.t)}>See all</Link></div></div>
    <div className="s0" key={at}><Rail list={s.list} /></div></>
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
  const key = shop.use((s) => s.seen.filter((c) => c !== now && !skip.includes(c)).slice(0, 5).join()), [list, setList] = useState<Mini[]>([])
  useEffect(() => { if (key) fetch('/api/search?codes=' + key).then((r) => r.json()).then((r) => setList(key.split(',').map((c) => r.list.find((p: Mini) => p.code === c)).filter(Boolean))).catch(() => {}) }, [key])
  return list.length ? <section className="sec"><div className="w"><div className="hd"><Wd t="You looked at these" /></div><Cards list={list} /></div></section> : null
}
