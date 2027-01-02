'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, ViewTransition } from 'react'
import { Ic, Pic } from '@/components/ui'
import { Heart, Price } from '@/components/shop/card'
import { useSwipe } from '@/components/shop/bits'
import { addToCart, change, fly, say, shop } from '@/components/shop/store'
import { cityOf, day, etaFrom, inr, photo, stateOf } from '@/lib/words'
import type { Mini } from '@/lib/types'

export function Buy({ p, ship, ask, stars, count }: { p: Mini; ship: { free: number; pack: number; max: number; cod: boolean }; ask: string; stars: number; count: number }) {
  const [view, setView] = useState(0), [qty, setQty] = useState(1), [pin, setPin] = useState(''), [said, setSaid] = useState(''), [stock, setStock] = useState(p.stock), go = useRouter()
  const on = shop.use((s) => s.cart.some((l) => l.c === p.code)), ready = shop.use((s) => s.ready), buy = useRef<HTMLDivElement>(null), bar = useRef<HTMLDivElement>(null), big = useRef<HTMLDivElement>(null), n = p.photos.length
  useEffect(() => {
    if (ready) change((s) => ({ seen: [p.code, ...s.seen.filter((c) => c !== p.code)].slice(0, 8) }))
    fetch(`/api/cart?i=${p.code}:1`).then((r) => r.json()).then((r) => r.lines[0] && setStock(r.lines[0].stock)).catch(() => {})
  }, [ready, p.code])
  useEffect(() => {
    if (!buy.current) return
    const io = new IntersectionObserver(([e]) => bar.current?.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top < 0))
    io.observe(buy.current)
    return () => io.disconnect()
  }, [stock])
  const line = { ...p, stock }, add = (e: React.MouseEvent<HTMLElement>) => { fly(e.currentTarget, photo(p.photos[0], 320)); say(p.name, p.photos[0]); addToCart(line, qty) }, now = () => { addToCart(line, qty); go.push('/checkout') }
  const check = (e: React.FormEvent) => { e.preventDefault(); setSaid(/^[1-9]\d{5}$/.test(pin) ? `Reaches ${cityOf(pin) || stateOf(pin) || 'you'} by ${day(etaFrom(ship))}` : 'Type a 6 digit PIN code') }
  const swipe = useSwipe(() => setView((v) => (v + 1) % n), () => setView((v) => (v - 1 + n) % n))
  return <><section className="sec tight"><div className="w pd"><div className="pv swipe2" {...swipe}>
    <div className="th" role="group" aria-label="Photos">{p.photos.map((x, i) => <button key={x} className="vt" type="button" aria-label={'Photo ' + (i + 1)} aria-pressed={view === i} onClick={() => setView(i)}><Pic n={x} sizes="62px" eager /></button>)}</div>
    <div className="big" ref={big} onPointerMove={(e) => { if (e.pointerType !== 'mouse') return; const b = big.current!.getBoundingClientRect(); big.current!.style.setProperty('--x', ((e.clientX - b.left) / b.width) * 100 + '%'); big.current!.style.setProperty('--y', ((e.clientY - b.top) / b.height) * 100 + '%') }}><ViewTransition name={'p-' + p.code} share="shot" default="none"><div className="sw1" style={{ backgroundImage: `url(${photo(p.photos[0], 320)})` }}>{p.photos.map((x, i) => <Pic key={x} className={'ps' + (view === i ? ' on' : '') + (i > 1 ? ' fit' : '')} n={x} alt={i ? '' : p.name + ', ' + p.look} sizes="(max-width: 920px) 324px, 620px" eager={!i} />)}</div></ViewTransition></div></div>
    <div className="pi"><div className="ph1"><h1>{p.name}</h1><Heart p={p} /></div><p className="sku"><span>{p.code}</span><span>{p.typ}</span>{count > 0 && <a href="#reviews"><Ic n="star" />{stars.toFixed(1)} ({count})</a>}</p><p className="j">{p.d}</p>
      <div className="rate"><Price p={p} big /><span>Price includes all taxes</span>{stock > 0 && stock < 6 && <span className="low1">Only {stock} left</span>}</div>
      {stock ? <div className="buy" ref={buy}><div className="qt lg"><button type="button" aria-label="Fewer pieces" disabled={qty < 2} onClick={() => setQty(qty - 1)}><Ic n="minus" /></button><i>{qty}</i><button type="button" aria-label="More pieces" disabled={qty >= Math.min(10, stock)} onClick={() => setQty(qty + 1)}><Ic n="pl" /></button></div><button className="btn line" type="button" onClick={add}><span>{on ? 'Update cart' : 'Add to cart'}</span></button><button className="btn gold" type="button" onClick={now}><span>Buy now</span></button></div>
      : <div className="buy so" ref={buy}><p><b>Sold out for now</b><span>Ask us when it will be ready again.</span></p><a className="btn gold" href={ask} target="_blank" rel="noopener"><Ic n="chat" /><span>Ask on WhatsApp</span></a></div>}
      <form className="pinb" onSubmit={check}><label htmlFor="pin">Delivery to</label><input id="pin" type="text" inputMode="numeric" maxLength={6} placeholder="PIN code" value={pin} onChange={(e) => { setPin(e.target.value.replace(/\D/g, '')); setSaid('') }} /><button type="submit">Check</button><p aria-live="polite">{said}</p></form>
      <ul className="tk">{[`Free delivery on orders of ${inr(ship.free)} or more`, ...(ship.cod ? ['Cash on delivery available'] : []), 'Checked by hand for finish, joints, locks and stones'].map((t) => <li key={t}><Ic n="tick" /><span>{t}</span></li>)}</ul><p className="nt">No return or refund. <Link href="/policy/returns">T&amp;C apply</Link></p></div>
  </div></section>
  <div className="abar" ref={bar}><div className="w"><Pic n={p.photos[0]} sizes="44px" /><div className="an"><b>{p.name}</b><span>{inr(p.price)}</span></div>{stock > 0 && <><button className="btn line" type="button" onClick={add}><span>{on ? 'Update cart' : 'Add to cart'}</span></button><button className="btn gold" type="button" onClick={now}><span>Buy now</span></button></>}</div></div></>
}
