'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Ic, Logo, None, Pic } from '../ui'
import { inr, word } from '@/lib/words'
import type { Mini } from '@/lib/types'
import { AddBtn, link, Price } from './card'
import { change, count, drop, heart, load, setQty, shop, shut, tell, ui } from './store'
import { saveHearts } from '@/app/actions'

const focus = (q: string) => setTimeout(() => document.querySelector<HTMLElement>(q)?.focus({ preventScroll: true }), 70)
export const Burger = () => <button className="burger" type="button" aria-label="Menu" onClick={() => { ui.set({ open: 'menu' }); focus('.drw.left .xb') }}><Ic n="menu" /></button>
export function HeadBtns() {
  const n = shop.use(count), f = shop.use((s) => s.saved.length), b = shop.use((s) => s.bump)
  return <div className="r">
    <button className="ib" type="button" aria-label="Search" onClick={() => { ui.set({ open: 'find' }); focus('.find input') }}><Ic n="look" /></button>
    <button className="ib" type="button" aria-label={'Saved designs, ' + f} onClick={() => { ui.set({ open: 'bag', tab: 'saved' }); focus('.drw.cart .xb') }}><Ic n="heart" /><b className={'cnt' + (f ? '' : ' nil')}>{f}</b></button>
    <Link className="ib acc" href="/account" aria-label="My account"><Ic n="user" /></Link>
    <button className="bag" type="button" aria-label={'Open your cart, ' + word(n, 'piece', 'pieces')} onClick={() => { ui.set({ open: 'bag', tab: 'cart' }); focus('.drw.cart .xb') }}><Ic n="bag" /><span className="bl">Cart</span><b className={'cnt b' + (b % 2)}>{n}</b></button>
  </div>
}
export function Qty({ c, n, name, max }: { c: string; n: number; name: string; max: number }) {
  return <div className="qt"><button type="button" aria-label={'Fewer of ' + name} disabled={n <= 1} onClick={() => setQty(c, n - 1)}><Ic n="minus" /></button><i>{n}</i><button type="button" aria-label={'More of ' + name} disabled={n >= Math.min(10, max)} onClick={() => setQty(c, n + 1)}><Ic n="pl" /></button></div>
}
export function FreeBar({ sub, free }: { sub: number; free: number }) {
  const left = Math.max(0, free - sub)
  return <div className="fbar"><p>{left ? `Add ${inr(left)} more for free delivery` : 'Your delivery is free'}</p><i aria-hidden="true"><b style={{ transform: `scaleX(${Math.min(1, sub / free)})` }} /></i></div>
}

function Drawer({ free }: { free: number }) {
  const open = ui.use((s) => s.open === 'bag'), tab = ui.use((s) => s.tab), cart = shop.use((s) => s.cart), saved = shop.use((s) => s.saved), n = shop.use(count)
  const [favs, setFavs] = useState<Mini[]>([])
  const sub = cart.reduce((t, l) => t + (l.stock ? l.price * l.n : 0), 0), key = saved.join()
  useEffect(() => {
    if (!open || tab !== 'saved' || !key) return
    fetch('/api/search?codes=' + key).then((r) => r.json()).then((r) => setFavs(r.list)).catch(() => {})
  }, [open, tab, key])
  const list = saved.map((c) => favs.find((p) => p.code === c)).filter((p): p is Mini => !!p)
  return <aside className={'drw cart' + (open ? ' open' : '')} role="dialog" aria-label="Your cart" aria-hidden={!open}>
    <div className="dh"><div className="dt" role="group" aria-label="Lists"><button type="button" aria-pressed={tab === 'cart'} onClick={() => ui.set({ tab: 'cart' })}>Cart<em>{n}</em></button><button type="button" aria-pressed={tab === 'saved'} onClick={() => ui.set({ tab: 'saved' })}>Saved<em>{saved.length}</em></button></div><button className="xb" type="button" aria-label="Close the cart" onClick={shut}><Ic n="x" /></button></div>
    {tab === 'cart' ? <><div className="ls">
      {!cart.length && <None h="Your cart is empty" p="Pick something you love and it will wait for you here."><Link className="btn line" href="/collection" onClick={shut}><span>Shop all designs</span></Link></None>}
      {cart.map((l) => <div className="it" key={l.c}><Pic n={l.photo} sizes="58px" /><div><Link href={link(l)} onClick={shut}><b>{l.name}</b></Link><div className="iq">{l.stock ? <Qty c={l.c} n={l.n} name={l.name} max={l.stock} /> : <span className="er">Sold out</span>}<strong>{inr(l.price * l.n)}</strong></div></div><button className="xb" type="button" aria-label={'Remove ' + l.name + ' from your cart'} onClick={() => drop(l.c)}><Ic n="x" /></button></div>)}
    </div>{cart.length > 0 && <div className="de"><FreeBar sub={sub} free={free} /><p className="tot"><span>{word(n, 'piece', 'pieces')}</span><b>{inr(sub)}</b></p><Link className="btn gold" href="/checkout" onClick={shut}><span>Checkout</span></Link><Link className="lk" href="/cart" onClick={shut}>View cart</Link></div>}</>
    : <div className="ls">{!saved.length && <None h="No saved designs yet" p="Tap the heart on any design to keep it here for later." />}
      {list.map((p) => <div className="it" key={p.code}><Pic n={p.photos[0]} sizes="58px" /><div><Link href={link(p)} onClick={shut}><b>{p.name}</b></Link><div className="iq"><AddBtn p={p} cls="mv" /><strong>{inr(p.price)}</strong></div></div><button className="xb" type="button" aria-label={'Remove ' + p.name + ' from saved designs'} onClick={() => heart(p.code)}><Ic n="x" /></button></div>)}</div>}
  </aside>
}

type Found = { code: string; slug: string; name: string; price: number; photos: string[] }
function Find() {
  const open = ui.use((s) => s.open === 'find'), [q, setQ] = useState(''), [r, setR] = useState<{ list: Found[]; n: number; q: string }>({ list: [], n: 0, q: '' }), go = useRouter()
  useEffect(() => {
    const w = q.trim()
    if (w.length < 2) return setR({ list: [], n: 0, q: '' })
    const stop = new AbortController(), t = setTimeout(() => fetch('/api/search?q=' + encodeURIComponent(w), { signal: stop.signal }).then((x) => x.json()).then((x) => setR({ ...x, q: w })).catch(() => {}), 170)
    return () => { clearTimeout(t); stop.abort() }
  }, [q])
  const all = () => { shut(); go.push('/collection?q=' + encodeURIComponent(q.trim())) }
  return <div className={'find' + (open ? ' open' : '')} role="dialog" aria-label="Search designs" aria-hidden={!open}><div className="w">
    <form className="fb1" onSubmit={(e) => { e.preventDefault(); if (q.trim()) all() }}><label className="srch"><Ic n="look" /><span className="vh">Search designs</span><input type="search" placeholder="Search jhumka, choker, KJ-N03" value={q} onChange={(e) => setQ(e.target.value)} /></label><button className="xb" type="button" aria-label="Close search" onClick={shut}><Ic n="x" /></button></form>
    {!q.trim() && <div className="hin"><span>Try</span>{['Choker', 'Jhumka', 'Mangalsutra', 'Hasli', 'Kada', 'Pearl'].map((t) => <button className="chip" type="button" key={t} onClick={() => { setQ(t); focus('.find input') }}>{t}</button>)}</div>}
    {r.q && <div className="fr1"><p><b>{r.n ? word(r.n, 'design', 'designs') + ' found' : 'No design matches that yet'}</b>{r.n > 0 && <button className="lk" type="button" onClick={all}>See all</button>}</p><ul>{r.list.map((p) => <li key={p.code}><Link href={link(p)} onClick={shut}><Pic n={p.photos[0]} sizes="64px" /><span><b>{p.name}</b><em>{inr(p.price)}</em></span></Link></li>)}</ul></div>}
  </div></div>
}
function Quick() {
  const open = ui.use((s) => s.open === 'quick'), p = ui.use((s) => s.quick)
  return <div className={'qvw' + (open ? ' open' : '')} role="dialog" aria-label="Quick view" aria-hidden={!open}>{p && <div className="qin"><button className="xb" type="button" aria-label="Close quick view" onClick={shut}><Ic n="x" /></button>
    <div className="qim"><Pic n={p.photos[0]} alt={p.name + ', ' + p.look} sizes="330px" />{p.photos[1] && <Pic n={p.photos[1]} sizes="330px" />}</div>
    <div className="qtx"><h2>{p.name}</h2><p className="sku"><span>{p.code}</span><span>{p.typ}</span></p><Price p={p} big /><p className="j">{p.d}</p><dl><div><dt>In the set</dt><dd>{p.set_text}</dd></div><div><dt>Colour and look</dt><dd>{p.look}</dd></div></dl><div className="acts"><AddBtn p={p} cls="btn gold" /><Link className="lk" href={link(p)} onClick={shut}>See full details</Link></div></div></div>}</div>
}
function Toast() {
  const t = ui.use((s) => s.toast), on = ui.use((s) => s.said && !s.open)
  return <div className={'toast' + (on ? ' open' : '')} role="status">{t && <><Pic n={t.photo} sizes="40px" /><span><b>{t.name}</b><em>Added to your cart</em></span><button type="button" onClick={() => ui.set({ open: 'bag', tab: 'cart' })}>View cart</button></>}</div>
}

/** Everything that floats over the page, and the small engine for reveals and page changes. */
export function Shell({ nav, cats, free, children }: { nav: ReactNode; cats: { t: string; href: string; photo: string }[]; free: number; children: ReactNode }) {
  const path = usePathname(), open = ui.use((s) => s.open), n = shop.use(count), root = useRef<HTMLDivElement>(null), stick = useRef<HTMLDivElement>(null), [swap, setSwap] = useState(false), last = useRef(0)

  useEffect(() => {
    load()
    fetch('/api/me').then((r) => r.json()).then((me) => {
      shop.set({ me })
      if (!me) return
      const all = [...new Set([...shop.get().saved, ...me.saved])]
      change(() => ({ saved: all }))
      if (all.length !== me.saved.length) saveHearts(all)
    }).catch(() => shop.set({ me: null }))
    const key = (e: KeyboardEvent) => e.key === 'Escape' && shut(), sync = (e: StorageEvent) => e.key === 'kaya' && load()
    addEventListener('keydown', key); addEventListener('storage', sync)
    const beat = setInterval(() => !document.hidden && tell({ kind: 'beat' }), 25000)
    return () => { removeEventListener('keydown', key); removeEventListener('storage', sync); clearInterval(beat) }
  }, [])

  useEffect(() => {
    shut()
    let old = false
    try { old = !!localStorage.getItem('k_old'); localStorage.setItem('k_old', '1') } catch {}
    tell({ kind: 'open', code: root.current!.querySelector<HTMLElement>('[data-code]')?.dataset.code, ref: history.length > 1 && performance.now() > 9000 ? '' : document.referrer, back: old })
  }, [path])

  // Runs before the new page is drawn, so reveals start with the page change and the small header never hangs over it.
  useLayoutEffect(() => {
    const el = root.current!, s = stick.current!, wait = setTimeout(() => setSwap(false), Math.max(0, 260 - (Date.now() - last.current)))
    s.style.transition = 'none'; s.classList.remove('show'); requestAnimationFrame(() => { s.style.transition = '' })
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { rootMargin: '0px 0px 4% 0px' })
    const seen = new WeakSet<Element>(), scan = () => el.querySelectorAll('.rv,.wds').forEach((x) => { if (!seen.has(x)) { seen.add(x); io.observe(x) } })
    scan()
    let f = 0
    const mo = new MutationObserver(() => { cancelAnimationFrame(f); f = requestAnimationFrame(scan) })
    mo.observe(el, { childList: true, subtree: true })
    const top = el.querySelector('.hero,.band'), so = new IntersectionObserver((es) => { const e = es[es.length - 1]; s.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0) }, { rootMargin: '-64px 0px 0px 0px' })
    if (top) so.observe(top)
    return () => { clearTimeout(wait); io.disconnect(); mo.disconnect(); so.disconnect(); cancelAnimationFrame(f) }
  }, [path])

  useEffect(() => { const b = document.documentElement; b.style.overflow = open && open !== 'find' ? 'hidden' : ''; return () => { b.style.overflow = '' } }, [open])

  const leave = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a')
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.origin !== location.origin || a.pathname === location.pathname || a.pathname.startsWith('/admin')) return
    last.current = Date.now(); setSwap(true); setTimeout(() => setSwap(false), 5000)
  }
  return <div className="K" id="top" ref={root} onClickCapture={leave}>
    {children}
    <div>
      <div className="stick" ref={stick}><div className="w bar">{nav}</div></div>
      <nav className="tabs" aria-label="Quick links"><Link href="/"><Ic n="home" /><span>Home</span></Link><Link href="/collection"><Ic n="grid" /><span>Shop</span></Link><button className="tl" type="button" onClick={() => ui.set({ open: 'bag', tab: 'cart' })}><Ic n="bag" /><span>Cart</span><b>{n}</b></button><Link href="/account"><Ic n="user" /><span>Account</span></Link></nav>
      <Toast />
      <div className={'veil' + (open ? ' open' : '')} onClick={shut} />
      <nav className={'drw left' + (open === 'menu' ? ' open' : '')} aria-label="Phone menu" aria-hidden={open !== 'menu'}><div className="dh"><Logo w={140} /><button className="xb" type="button" aria-label="Close menu" onClick={shut}><Ic n="x" /></button></div><div className="mm">{cats.map((c) => <Link key={c.t} href={c.href} onClick={shut}><Pic n={c.photo} sizes="48px" /><span>{c.t}</span></Link>)}</div>{[['All designs', '/collection'], ['Wholesale', '/wholesale'], ['About', '/about'], ['Contact', '/contact'], ['Track order', '/track'], ['My account', '/account']].map(([t, h]) => <Link key={h} href={h} onClick={shut}>{t}</Link>)}</nav>
      <Drawer free={free} /><Find /><Quick />
      <div className={'swap' + (swap ? ' on' : '')} aria-hidden="true" />
    </div>
  </div>
}
