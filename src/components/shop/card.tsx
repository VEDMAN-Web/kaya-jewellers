'use client'
import Link from 'next/link'
import { useState, ViewTransition } from 'react'
import { Ic, Pic } from '../ui'
import { inr, off, photo } from '@/lib/words'
import type { Mini } from '@/lib/types'
import { addToCart, fly, heart, say, shop, ui } from './store'

export const link = (p: { slug: string }) => '/design/' + p.slug
export function Price({ p, big }: { p: Pick<Mini, 'price' | 'mrp' | 'stock'>; big?: boolean }) {
  const o = off(p)
  return <p className={'pr' + (big ? ' big1' : '')}><b>{inr(p.price)}</b>{o && <><s>{inr(p.mrp!)}</s><em>{o}</em></>}{!big && p.stock > 0 && p.stock < 6 && <i>Only {p.stock} left</i>}</p>
}
export function Heart({ p }: { p: Pick<Mini, 'code' | 'name'> }) {
  const on = shop.use((s) => s.saved.includes(p.code))
  return <button className="hrt" type="button" aria-pressed={on} aria-label={(on ? 'Remove ' : 'Save ') + p.name + (on ? ' from saved designs' : ' for later')} onClick={() => heart(p.code)}><Ic n="heart" /></button>
}
export function AddBtn({ p, cls = 'add' }: { p: Mini; cls?: string }) {
  const on = shop.use((s) => s.cart.some((l) => l.c === p.code)), out = !p.stock
  const go = (e: React.MouseEvent<HTMLElement>) => {
    if (out) return
    if (on) return ui.set({ open: 'bag', tab: 'cart' })
    fly(e.currentTarget, photo(p.photos[0], 320)); say(p.name, p.photos[0]); addToCart(p)
  }
  const t = out ? 'Sold out' : on ? 'In your cart' : 'Add to cart'
  return <button className={cls + (out ? ' out' : '')} type="button" aria-pressed={on} aria-disabled={out} aria-label={out ? p.name + ' is sold out' : on ? p.name + ' is in your cart, open the cart' : 'Add ' + p.name + ' to your cart'} onClick={go}>{cls === 'add' && !out && <Ic n={on ? 'tick' : 'bag'} />}<span>{t}</span></button>
}
export function Card({ p, i = 0, eager }: { p: Mini; i?: number; eager?: boolean }) {
  const [near, setNear] = useState(false), [go, setGo] = useState(false)
  return <article className={'pc' + (eager ? '' : ' rv')} style={{ '--i': i % 4 }} onPointerEnter={() => setNear(true)} onClickCapture={(e) => setGo(!!(e.target as HTMLElement).closest('a'))}>
    <div className="pt"><Link href={link(p)} className="ph" tabIndex={-1} aria-hidden="true"><ViewTransition name={go ? 'p-' + p.code : undefined} share="shot" default="none"><span className="sh1"><Pic n={p.photos[0]} alt="" eager={eager} /></span></ViewTransition>{near && p.photos[1] && <Pic className="b" n={p.photos[1]} />}</Link><Heart p={p} /><button className="qv" type="button" aria-label={'Quick view of ' + p.name} onClick={() => ui.set({ open: 'quick', quick: p })}><Ic n="eye" /><span>Quick view</span></button><AddBtn p={p} /></div>
    <div className="pn"><h3><Link href={link(p)}>{p.name}</Link></h3><p className="ty">{p.n > 1 ? 'Set of ' + p.n : p.set_text}</p><Price p={p} /></div>
  </article>
}
/** With `glide`, cards slide to their new place when the list is filtered or sorted. */
export const Cards = ({ list, cls = '', eager = 0, glide }: { list: Mini[]; cls?: string; eager?: number; glide?: boolean }) => <ul className={'gr ' + cls}>{list.map((p, i) => { const li = <li key={p.code}><Card p={p} i={i} eager={i < eager} /></li>; return glide ? <ViewTransition key={p.code} enter="it-in" exit="it-out" update="it-go" share="none" default="none">{li}</ViewTransition> : li })}</ul>
