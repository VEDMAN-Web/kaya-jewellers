'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Frame, Ic, None, Pic } from '@/components/ui'
import { AddressFields, Field, useForm } from '@/components/shop/form'
import { change, shop, step } from '@/components/shop/store'
import { confirmPay, placeOrder } from '@/app/actions'
import { cityOf, day, etaFrom, full, inr, need, stateOf } from '@/lib/words'
import type { Address } from '@/lib/types'
import { Bill, Coupon, NoReturn, useQuote } from '../cart/view'

type Rzp = new (o: Record<string, unknown>) => { open: () => void; on: (e: string, f: () => void) => void }
const load = () => new Promise<Rzp>((ok, no) => {
  const w = window as unknown as { Razorpay?: Rzp }
  if (w.Razorpay) return ok(w.Razorpay)
  const s = document.createElement('script'); s.src = 'https://checkout.razorpay.com/v1/checkout.js'; s.onload = () => ok(w.Razorpay!); s.onerror = no; document.head.append(s)
})
const KEYS = ['name', 'phone', 'pin', 'house', 'area', 'city', 'state']
export function Checkout({ me, addrs, online, ship }: { me: { name: string; email: string; phone: string } | null; addrs: Address[]; online: boolean; ship: { pack: number; max: number; cod: boolean; codMax: number } }) {
  const f = useForm({ email: me?.email || '', name: me?.name || '', phone: me?.phone || '', pin: '', house: '', area: '', city: '', state: '', note: '' }, (k, v) => (k === 'pin' && /^\d{6}$/.test(v) ? { city: cityOf(v), state: stateOf(v) } : {}))
  const cart = shop.use((s) => s.cart), ready = shop.use((s) => s.ready), q = useQuote(), go = useRouter(), n = cart.reduce((t, l) => t + l.n, 0)
  const [pick, setPick] = useState(addrs[0]?.id || 0), [typing, setTyping] = useState(!addrs.length), [pay, setPay] = useState<'online' | 'cod'>(online ? 'online' : 'cod'), [busy, setBusy] = useState(''), [error, setError] = useState(''), [red, setRed] = useState(false), [keep, setKeep] = useState(true)
  useEffect(() => { step(3) }, [])
  const codOk = ship.cod && (!q || q.total <= ship.codMax), pin = typing ? f.v.pin : addrs.find((a) => a.id === pick)?.pin || ''
  const done = (no: string, k: string) => { step(4); change(() => ({ cart: [], coupon: '' })); go.replace(`/order/${no}?k=${k}&new=1`) }
  const place = async () => {
    setError(''); setRed(false)
    if (f.wrong(need(f.v, ['email', ...(typing ? KEYS : [])]))) return setRed(true)
    setBusy(pay === 'cod' ? 'Placing your order' : 'Opening secure payment')
    try {
      const r = await placeOrder({ cart: cart.map(({ c, n }) => ({ c, n })), coupon: q?.coupon || '', email: f.v.email, addressId: typing ? null : pick, address: f.v, note: f.v.note, pay, keep })
      if (f.wrong(r.bad)) { setRed(true); return setBusy('') }
      if (r.error) { setError(r.error); setBusy(''); return }
      if (r.no) return done(r.no, r.k!)
      const p = r.pay!, R = await load()
      const box = new R({ key: p.key, order_id: p.order, amount: p.amount, currency: 'INR', name: 'Kaya Jewellery', description: 'Your order', image: location.origin + '/apple.png', prefill: { name: p.name, email: p.email, contact: p.phone }, theme: { color: '#5B0D1F' },
        handler: async (x: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => { setBusy('Checking your payment'); const c = await confirmPay({ order: x.razorpay_order_id, payment: x.razorpay_payment_id, sign: x.razorpay_signature }); if (c.no) done(c.no, c.k!); else { setError(c.error!); setBusy('') } },
        modal: { ondismiss: () => { setBusy(''); setError('The payment was not finished, so no money was taken. You can try again.') } } })
      box.open()
    } catch { setError('Something went wrong. Check your internet and try again.'); setBusy('') }
  }
  if (ready && !cart.length && !busy) return <main><section className="sec ivory first tight"><div className="w"><None h="Your cart is empty" p="Add a piece first, then come back here to order it."><Link className="btn wine" href="/collection"><span>Shop all designs</span></Link></None></div></section></main>
  return <main><section className="sec ivory first tight"><div className="w co"><div className="cos"><h1>Checkout</h1>
    <section className="cp"><div className="cph"><i>1</i><h2>Your contact</h2>{!me && <p>Have an account? <Link className="lk dk" href="/signin?next=/checkout">Sign in</Link></p>}</div><div className="cpb"><div className="fr2"><Field f={f} k="email" l="Email" type="email" autoComplete="email" /><p className="nt ask">{me ? `Signed in as ${me.name}.` : 'We send the bill and the tracking number here. You can order without an account.'}</p></div></div></section>
    <section className="cp"><div className="cph"><i>2</i><h2>Delivery address</h2></div><div className="cpb">
      {!typing && <><div className="rcs" role="radiogroup" aria-label="Saved addresses">{addrs.map((a) => <button key={a.id} className="rc" type="button" role="radio" aria-checked={a.id === pick} onClick={() => setPick(a.id)}><i /><span><b>{a.name}{a.main && <u>Default</u>}</b><em>{full(a)}</em><em>+91 {a.phone}</em></span></button>)}</div><button className="lk dk" type="button" onClick={() => setTyping(true)}>Use another address</button></>}
      {typing && <><AddressFields f={f} />{me && <label className="ck"><input type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /><span>Save this address for next time</span></label>}{addrs.length > 0 && <button className="lk dk" type="button" onClick={() => setTyping(false)}>Use a saved address</button>}</>}
      <p className="eta"><Ic n="truck" /><span>{/^\d{6}$/.test(pin) ? `Reaches ${cityOf(pin) || stateOf(pin) || 'you'} by ${day(etaFrom(ship))}` : 'Type your PIN code to see the delivery date'}</span></p></div></section>
    <section className="cp"><div className="cph"><i>3</i><h2>Payment</h2></div><div className="cpb"><div className="rcs" role="radiogroup" aria-label="Payment">
      {online && <button className="rc" type="button" role="radio" aria-checked={pay === 'online'} onClick={() => setPay('online')}><i /><Ic n="card" /><span><b>Pay online</b><em>UPI, card, net banking or wallet. A secure payment window opens.</em></span></button>}
      {ship.cod && <button className="rc" type="button" role="radio" aria-checked={pay === 'cod'} disabled={!codOk} onClick={() => setPay('cod')}><i /><Ic n="cash" /><span><b>Cash on delivery</b><em>{codOk ? 'Pay the courier when the parcel reaches you.' : `Works on orders up to ${inr(ship.codMax)}.`}</em></span></button>}</div><Field f={f} k="note" l="Note or gift message, if you want one" maxLength={300} /></div></section></div>
    <aside className="form sum"><Frame /><h2>Your order</h2><ul className="cit">{cart.map((l) => <li key={l.c}><span className="ph"><Pic n={l.photo} sizes="52px" /></span><div><b>{l.name}</b><em>Qty {l.n}</em></div><strong>{inr(l.price * l.n)}</strong></li>)}</ul>{q && <><Bill q={q} n={n} /><Coupon q={q} /><button className="btn gold" type="button" disabled={!!busy || (pay === 'cod' && !codOk)} onClick={place}><Ic n="lock" /><span>{pay === 'cod' ? 'Place order, ' : 'Pay '}{inr(q.total)}</span></button></>}{red && <p className="er" role="alert">Please fill the boxes marked in red.</p>}{error && <p className="er" role="alert">{error}</p>}<p className="nt"><NoReturn /></p></aside></div></section>
    <div className={'payw' + (busy ? ' open' : '')} role="status"><div><span className="spin" /><b>{busy}</b><p>Please do not close this page.</p></div></div></main>
}
