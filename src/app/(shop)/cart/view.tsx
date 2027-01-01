'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { Frame, Hd, Ic, None, Pic } from '@/components/ui'
import { Cards, link } from '@/components/shop/card'
import { FreeBar, Qty } from '@/components/shop/shell'
import { change, drop, heart, price, shop } from '@/components/shop/store'
import { inr, word } from '@/lib/words'
import type { Mini, Quote } from '@/lib/types'

/** The bill, always worked out by the server. */
export function useQuote() {
  const key = shop.use((s) => (s.ready ? s.cart.map((l) => l.c + l.n).join() + '|' + s.coupon : null)), [q, setQ] = useState<Quote | null>(null)
  useEffect(() => { if (key === null) return; let on = true; price().then((r) => on && r && setQ(r)); return () => { on = false } }, [key])
  return q
}
export function Bill({ q, n }: { q: Quote; n: number }) {
  return <dl><div><dt>{word(n, 'piece', 'pieces')}</dt><dd>{inr(q.sub)}</dd></div>{q.disc > 0 && <div className="gr1"><dt>Coupon {q.coupon}</dt><dd>- {inr(q.disc)}</dd></div>}<div><dt>Delivery</dt><dd>{q.ship ? inr(q.ship) : 'Free'}</dd></div><div className="tt"><dt>Total</dt><dd>{inr(q.total)}</dd></div></dl>
}
export function Coupon({ q }: { q: Quote }) {
  const saved = shop.use((s) => s.coupon), [t, setT] = useState<string | null>(null)
  return <form className="cpn" onSubmit={(e) => { e.preventDefault(); change(() => ({ coupon: (t ?? saved).trim().toUpperCase() })); setT(null) }}><label><span className="vh">Coupon code</span><input type="text" placeholder="Coupon code" value={t ?? saved} onChange={(e) => setT(e.target.value.toUpperCase())} /></label><button className="btn line dk" type="submit"><span>Apply</span></button>{saved && t === null && (q.couponError || q.coupon) && <p aria-live="polite" className={q.couponError ? 'er' : 'okt'}>{q.couponError || `${q.coupon} applied, you save ${inr(q.disc)}`}</p>}</form>
}
export const NoReturn = () => <>No return or refund, except for a damaged or wrong piece. <Link href="/policy/returns">T&amp;C apply</Link></>

export function Cart({ small }: { small: Mini[] }) {
  const cart = shop.use((s) => s.cart), ready = shop.use((s) => s.ready), saved = shop.use((s) => s.saved), q = useQuote(), n = cart.reduce((t, l) => t + l.n, 0), [favs, setFavs] = useState<Mini[]>([]), key = saved.join()
  useEffect(() => { if (key) fetch('/api/search?codes=' + key).then((r) => r.json()).then((r) => setFavs(r.list)).catch(() => {}) }, [key])
  const later = (c: string) => { if (!saved.includes(c)) heart(c); drop(c) }, mine = favs.filter((p) => saved.includes(p.code)), more = small.filter((p) => !cart.some((l) => l.c === p.code)).slice(0, 4), out = cart.some((l) => !l.stock)
  return <main><section className="sec ivory first tight"><div className="w ql"><div><div className="qh"><h1>Your cart</h1></div>
    {ready && !cart.length && <None h="Your cart is empty" p="Pick something you love and it will wait for you here."><Link className="btn wine" href="/collection"><span>Shop all designs</span></Link></None>}
    {q && cart.length > 0 && <FreeBar sub={q.sub - q.disc} free={q.free} />}
    <ul className="lrs">{cart.map((l) => <li className="lr" key={l.c}><Link className="ph" href={link(l)}><Pic n={l.photo} alt={l.name} sizes="88px" /></Link><div className="lx"><h2><Link href={link(l)}>{l.name}</Link></h2><p>{l.set}</p><p className="pr"><b>{inr(l.price)}</b>{l.mrp && l.mrp > l.price && <s>{inr(l.mrp)}</s>}<button className="lk dk" type="button" onClick={() => later(l.c)}>Save for later</button></p></div>{l.stock ? <Qty c={l.c} n={l.n} name={l.name} max={l.stock} /> : <span className="qt er">Sold out</span>}<strong className="lt1">{inr(l.stock ? l.price * l.n : 0)}</strong><button className="xb" type="button" aria-label={'Remove ' + l.name + ' from your cart'} onClick={() => drop(l.c)}><Ic n="x" /></button></li>)}</ul></div>
    {q && cart.length > 0 && <aside className="form sum"><Frame /><h2>Order summary</h2><Bill q={q} n={n} /><Coupon q={q} />{out ? <p className="er">Please remove the piece that is sold out.</p> : <Link className="btn gold" href="/checkout"><span>Go to checkout</span></Link>}<p className="nt">Prices include all taxes. <NoReturn /></p></aside>}</div></section>
    {mine.length > 0 && <section className="sec white"><div className="w"><Hd h="Saved for later" /><Cards list={mine} cls="fw" /></div></section>}
    {more.length > 0 && <section className="sec ivory"><div className="w"><Hd h="Small things that go with it" /><Cards list={more} /></div></section>}</main>
}
