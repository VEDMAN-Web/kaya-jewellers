'use client'
import { useSyncExternalStore } from 'react'
import type { Line, Mini, Quote } from '@/lib/types'

export type Me = { name: string; email: string; phone: string; saved: string[] }
type State = { cart: Line[]; saved: string[]; seen: string[]; coupon: string; me: Me | null | undefined; ready: boolean; bump: number }
type Ui = { open: '' | 'menu' | 'bag' | 'find' | 'quick' | 'side'; tab: 'cart' | 'saved'; quick: Mini | null; toast: { name: string; photo: string } | null; said: boolean; stay: boolean }

function make<T extends object>(first: T) {
  let now = first
  const subs = new Set<() => void>()
  const on = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
  const set = (v: Partial<T> | ((s: T) => Partial<T>)) => { now = { ...now, ...(typeof v === 'function' ? v(now) : v) }; subs.forEach((f) => f()) }
  const use = <R,>(pick: (s: T) => R) => useSyncExternalStore(on, () => pick(now), () => pick(first))
  return { get: () => now, set, use }
}
export const shop = make<State>({ cart: [], saved: [], seen: [], coupon: '', me: undefined, ready: false, bump: 0 })
export const ui = make<Ui>({ open: '', tab: 'cart', quick: null, toast: null, said: false, stay: false })

const KEY = 'kaya'
const keep = () => { const { cart, saved, seen, coupon } = shop.get(); try { localStorage.setItem(KEY, JSON.stringify({ cart, saved, seen, coupon })) } catch {} }
export function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); shop.set({ cart: s.cart || [], saved: s.saved || [], seen: s.seen || [], coupon: s.coupon || '', ready: true }) } catch { shop.set({ ready: true }) }
}
export const change = (f: (s: State) => Partial<State>) => { shop.set(f); keep() }
export const count = (s: State) => s.cart.reduce((t, l) => t + l.n, 0)

export function addToCart(p: Pick<Mini, 'code' | 'slug' | 'name' | 'photos' | 'price' | 'mrp' | 'stock' | 'set_text'>, n = 1) {
  const line: Line = { c: p.code, n: Math.min(10, p.stock, Math.max(1, n)), slug: p.slug, name: p.name, photo: p.photos[0], price: p.price, mrp: p.mrp, stock: p.stock, set: p.set_text }
  change((s) => ({ cart: [...s.cart.filter((l) => l.c !== p.code), line], bump: s.bump + 1 }))
  step(2)
}
export const setQty = (c: string, n: number) => change((s) => ({ cart: s.cart.map((l) => (l.c === c ? { ...l, n: Math.max(1, Math.min(10, l.stock || 1, n)) } : l)), bump: s.bump + 1 }))
export const drop = (c: string) => change((s) => ({ cart: s.cart.filter((l) => l.c !== c), bump: s.bump + 1 }))
export const heart = (c: string) => {
  change((s) => ({ saved: s.saved.includes(c) ? s.saved.filter((x) => x !== c) : [c, ...s.saved] }))
  if (shop.get().me) import('@/app/actions').then((a) => a.saveHearts(shop.get().saved))
}
let t: ReturnType<typeof setTimeout>
export function say(name: string, photo: string) { clearTimeout(t); ui.set({ toast: { name, photo }, said: true }); t = setTimeout(() => ui.set({ said: false }), 2600) }
export const shut = () => ui.set({ open: '' })

/** Asks the server for the real prices. The cart on this screen follows its answer. */
export async function price(): Promise<Quote | null> {
  const { cart, coupon } = shop.get()
  try {
    const r = await fetch('/api/cart?' + new URLSearchParams({ i: cart.map((l) => l.c + ':' + l.n).join(','), c: coupon }))
    if (!r.ok) return null
    const q = (await r.json()) as Quote, was = shop.get()
    if (was.cart.map((l) => l.c + l.n).join() === cart.map((l) => l.c + l.n).join()) change(() => ({ cart: q.lines }))
    return q
  } catch { return null }
}

const sid = () => { try { let s = sessionStorage.getItem('v'); if (!s) { s = crypto.randomUUID(); sessionStorage.setItem('v', s) } return s } catch { return '' } }
export function tell(b: Record<string, unknown>) {
  const s = sid()
  if (s) navigator.sendBeacon?.('/api/visit', JSON.stringify({ sid: s, path: location.pathname, ...b }))
}
export const step = (n: number) => tell({ step: n })

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches
/** The photo that flies from a card into the cart. Only position and opacity move, so it stays smooth. */
export function fly(from: HTMLElement | null, src: string) {
  if (!from || still()) return
  const box = from.closest('.pc,.pd,.qin,.abar'), im = box && [...box.querySelectorAll('img')].find((n) => n.offsetWidth > 40)
  const to = [...document.querySelectorAll<HTMLElement>('.bag, .tabs .tl')].find((n) => { const q = n.getBoundingClientRect(); return q.width && q.top >= -4 && q.top < innerHeight && getComputedStyle(n).visibility !== 'hidden' })
  if (!to) return
  const a = (im || from).getBoundingClientRect(), z = to.getBoundingClientRect(), w = Math.min(a.width, 200), n = new Image()
  n.src = src; n.className = 'fly'
  n.style.cssText = `left:${a.left + (a.width - w) / 2}px;top:${a.top + (a.height - w) / 2}px;width:${w}px;height:${w}px`
  document.querySelector('.K')!.appendChild(n)
  const dx = z.left + z.width / 2 - (a.left + a.width / 2), dy = z.top + z.height / 2 - (a.top + a.height / 2)
  n.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx * 0.45}px,${dy * 0.45 - 46}px) scale(.5)`, opacity: 0.95, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) scale(.08)`, opacity: 0.35 }], { duration: 780, easing: 'cubic-bezier(.45,.05,.35,1)' }).onfinish = () => n.remove()
}
