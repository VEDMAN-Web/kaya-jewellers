import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { sql } from './db'
import { open, token } from './lock'
import { mail } from './mail'
import { settings } from './data'
import { etaFrom, inr, STAGES, day } from './words'
import type { Address, Line, Order, Quote } from './types'

export type Want = { c: string; n: number }
const MAX = 10
export const clean = (w: unknown): Want[] => {
  const m = new Map<string, number>()
  if (Array.isArray(w)) for (const x of w.slice(0, 40)) if (x && typeof x.c === 'string' && Number.isInteger(x.n) && x.n > 0) m.set(x.c, Math.min(MAX, (m.get(x.c) || 0) + x.n))
  return [...m].map(([c, n]) => ({ c, n }))
}
type Rule = { code: string; kind: 'percent' | 'flat'; amount: number; min: number; max_uses: number | null; used: number; ends: string | null; active: boolean }
const cut = (r: Rule, sub: number) => Math.min(sub, r.kind === 'percent' ? Math.round((sub * r.amount) / 100) : r.amount)
function why(r: Rule | undefined, sub: number) {
  if (!r || !r.active) return 'This code does not work. Check the spelling.'
  if (r.ends && new Date(r.ends).getTime() + 864e5 < Date.now()) return 'This code has ended.'
  if (r.max_uses !== null && r.used >= r.max_uses) return 'This code has been used up.'
  return sub < r.min ? 'This code works on orders of ' + inr(r.min) + ' or more.' : ''
}

/** The only place where a price is worked out. The browser never decides one. */
export async function quote(want: Want[], code = ''): Promise<Quote> {
  const { shop } = await settings(), up = code.trim().toUpperCase().slice(0, 30)
  const rows = want.length ? await sql`select code, slug, name, photos, price, mrp, stock, set_text from products where live and code in ${sql(want.map((w) => w.c))}` : []
  const lines = want.flatMap((w): Line[] => { const p = rows.find((r) => r.code === w.c); return p ? [{ c: p.code, n: Math.min(w.n, Math.max(1, p.stock)), slug: p.slug, name: p.name, photo: p.photos[0], price: p.price, mrp: p.mrp, stock: p.stock, set: p.set_text }] : [] })
  const sub = lines.reduce((t, l) => t + (l.stock ? l.price * l.n : 0), 0)
  const [rule] = up ? await sql<Rule[]>`select * from coupons where code = ${up}` : []
  const couponError = up ? why(rule, sub) : '', disc = up && !couponError ? cut(rule, sub) : 0
  const left = Math.max(0, shop.free - (sub - disc)), ship = sub && left ? shop.fee : 0
  return { lines, sub, disc, ship, total: sub - disc + ship, left: sub ? left : shop.free, free: shop.free, coupon: disc ? up : '', couponError }
}

export class Stop extends Error {}
export type NewOrder = { want: Want[]; coupon: string; email: string; addr: Omit<Address, 'id' | 'main'>; note: string; pay: 'online' | 'cod'; customerId: number | null }

/** Takes the stock and writes the order in one step. If anything fails, nothing is kept. */
export async function createOrder(o: NewOrder) {
  const { shop } = await settings()
  const made = await sql.begin(async (tx) => {
    const rows = await tx`select code, name, photos, price, stock from products where live and code in ${tx(o.want.map((w) => w.c))} order by code for update`
    const items = o.want.map((w) => {
      const p = rows.find((r) => r.code === w.c)
      if (!p) throw new Stop('A piece in your cart is no longer sold. Please take it out of the cart.')
      if (p.stock < w.n) throw new Stop(p.stock ? `Only ${p.stock} left of ${p.name}. Please change the number.` : `${p.name} has just sold out. Please take it out of the cart.`)
      return { code: p.code as string, name: p.name as string, photo: (p.photos[0] || '') as string, price: p.price as number, qty: w.n }
    })
    const sub = items.reduce((t, i) => t + i.price * i.qty, 0)
    let disc = 0
    if (o.coupon) {
      const [r] = await tx<Rule[]>`select * from coupons where code = ${o.coupon.toUpperCase()} for update`
      const bad = why(r, sub)
      if (bad) throw new Stop(bad)
      disc = cut(r, sub)
      await tx`update coupons set used = used + 1 where code = ${r.code}`
    }
    const ship = sub - disc >= shop.free ? 0 : shop.fee, total = sub - disc + ship
    if (o.pay === 'cod' && (!shop.cod || total > shop.codMax)) throw new Stop(shop.cod ? `Cash on delivery works up to ${inr(shop.codMax)}. Please pay online.` : 'Cash on delivery is not available now.')
    for (const i of items) await tx`update products set stock = stock - ${i.qty} where code = ${i.code}`
    const [row] = await tx<Order[]>`insert into orders ${tx({ key: token(), customer_id: o.customerId, email: o.email, name: o.addr.name, phone: o.addr.phone, addr: tx.json(o.addr), sub, disc, coupon: o.coupon ? o.coupon.toUpperCase() : null, ship, total, pay: o.pay, draft: o.pay === 'online', eta: etaFrom(shop), note: o.note, stamps: tx.json({ 0: new Date().toISOString() }) })} returning *`
    await tx`insert into order_items ${tx(items.map((i) => ({ ...i, order_id: row.id })))}`
    return { ...row, items }
  })
  if (o.pay === 'cod') await placed(made)
  revalidatePath('/', 'layout')
  return made
}
const site = () => process.env.SITE_URL || ''
async function placed(o: Order) {
  const { alerts } = await settings(), list = o.items.map((i) => `${i.name}, ${i.qty} x ${inr(i.price)}`)
  await sql`insert into order_log (order_id, by_name, text) values (${o.id}, 'Website', ${o.pay === 'cod' ? 'Order placed, cash on delivery' : 'Order placed and paid online'})`
  await mail(o.email, `Your order ${o.no} is placed`, [`Thank you, ${o.name}.`, ...list, `Total ${inr(o.total)}, ${o.pay === 'cod' ? 'cash on delivery' : 'paid online'}.`, `It should reach you by ${day(o.eta)}.`], ['See your order', `${site()}/order/${o.no}?k=${o.key}`])
  if (alerts.order && alerts.mail) await mail(alerts.mail, `New order ${o.no}, ${inr(o.total)}`, [`${o.name}, ${o.addr.city}`, ...list, o.pay === 'cod' ? 'Cash on delivery' : 'Paid online'], ['Open the order', `${site()}/admin/orders/${o.no}`])
  if (alerts.low && alerts.mail) {
    const low = await sql`select name, stock from products where code in ${sql(o.items.map((i) => i.code))} and stock < 5`
    if (low.length) await mail(alerts.mail, 'Some designs are almost sold out', low.map((l) => `${l.name}: ${l.stock} left`), ['Open designs', `${site()}/admin/designs`])
  }
}
async function giveBack(tx: typeof sql, id: number) {
  const [r] = await tx`update orders set held = false where id = ${id} and held returning coupon`
  if (!r) return
  await tx`update products p set stock = p.stock + i.qty from order_items i where i.order_id = ${id} and p.code = i.code`
  if (r.coupon) await tx`update coupons set used = greatest(0, used - 1) where code = ${r.coupon}`
}
/** Online orders that were never paid give their stock back after 45 minutes. */
export async function sweep() {
  const old = await sql`select id from orders where draft and held and at < now() - interval '45 minutes'`
  for (const o of old) await sql.begin((tx) => giveBack(tx as unknown as typeof sql, o.id))
  if (old.length) revalidatePath('/', 'layout')
  await sql`delete from live where seen < now() - interval '1 day'`
}
export async function cancel(id: number, by: string) {
  const ok = await sql.begin(async (tx) => {
    const [r] = await tx`update orders set stage = -1, stamps = stamps || ${tx.json({ x: new Date().toISOString() })} where id = ${id} and stage between 0 and 1 returning id`
    if (!r) return false
    await giveBack(tx as unknown as typeof sql, id)
    await tx`insert into order_log (order_id, by_name, text) values (${id}, ${by}, 'Order cancelled, pieces put back in stock')`
    return true
  })
  if (ok) revalidatePath('/', 'layout')
  return ok
}
const itemsOf = (ids: number[]) => sql`select i.order_id, i.code, i.name, i.photo, i.price, i.qty, p.slug, exists (select 1 from reviews r where r.order_id = i.order_id and r.code = i.code) reviewed from order_items i left join products p on p.code = i.code and p.live where i.order_id in ${sql(ids)} order by i.price desc`
export async function withItems(rows: Order[]) {
  const all = rows.length ? await itemsOf(rows.map((r) => r.id)) : []
  return rows.map((r) => ({ ...r, items: all.filter((i) => i.order_id === r.id) as unknown as Order['items'] }))
}
export async function orderByNo(no: string) {
  const rows = await sql<Order[]>`select * from orders where no = ${no.trim().toUpperCase().slice(0, 20)} and not draft`
  return (await withItems(rows))[0] as Order | undefined
}
/** Sends the customer a mail when the parcel moves. */
export async function stageMail(o: Order) {
  if (o.stage < 1) return
  await mail(o.email, `Your order ${o.no}: ${STAGES[o.stage].toLowerCase()}`, [`Namaste ${o.name},`, o.stage === 4 ? 'Your parcel has been delivered. We hope you love it.' : `Your parcel is now at this step: ${STAGES[o.stage].toLowerCase()}.`, ...(o.stage === 2 && o.awb ? [`Courier: ${o.courier || 'our courier partner'}, tracking number ${o.awb}`] : [])], ['See your order', `${site()}/order/${o.no}?k=${o.key}`])
}

// Razorpay
type Keys = { id: string; secret: string; hook: string }
export async function payKeys(): Promise<Keys | null> {
  const [r] = await sql<{ value: Keys }[]>`select value from settings where key = 'pay'`
  return r?.value?.id && r.value.secret ? { id: r.value.id, secret: open(r.value.secret), hook: r.value.hook ? open(r.value.hook) : '' } : null
}
const api = process.env.RAZORPAY_API || 'https://api.razorpay.com/v1'
const auth = (k: Keys) => 'Basic ' + Buffer.from(k.id + ':' + k.secret).toString('base64')
export async function startPay(o: Order) {
  const k = await payKeys()
  try {
    if (!k) throw new Error('no keys')
    const r = await fetch(api + '/orders', { method: 'POST', headers: { authorization: auth(k), 'content-type': 'application/json' }, body: JSON.stringify({ amount: o.total * 100, currency: 'INR', receipt: o.no }), signal: AbortSignal.timeout(15000) })
    if (!r.ok) throw new Error('Razorpay answered ' + r.status)
    const { id } = (await r.json()) as { id: string }
    await sql`update orders set rzp_order = ${id} where id = ${o.id}`
    return { key: k.id, order: id }
  } catch (e) {
    console.error('pay', (e as Error).message)
    await sql.begin((tx) => giveBack(tx as unknown as typeof sql, o.id))
    throw new Stop('Online payment is not working right now. Please choose cash on delivery, or try again in a few minutes.')
  }
}
export const signed = (secret: string, text: string, sign: string) => {
  const a = Buffer.from(createHmac('sha256', secret).update(text).digest('hex')), b = Buffer.from(sign)
  return a.length === b.length && timingSafeEqual(a, b)
}
/** Marks an order as paid once, however many times Razorpay tells us. */
export async function paid(rzpOrder: string, payment: string) {
  const row = await sql.begin(async (tx) => {
    const [r] = await tx<(Order & { held: boolean })[]>`update orders set paid = 'paid', draft = false, rzp_payment = ${payment} where rzp_order = ${rzpOrder} and paid = 'due' returning *`
    if (r && !r.held) {
      // The money came after the stock was given back. Take it again, and tell the staff if a piece is gone.
      const items = await tx`select code, qty from order_items where order_id = ${r.id}`
      let gone = false
      for (const i of items) if (!(await tx`update products set stock = stock - ${i.qty} where code = ${i.code} and stock >= ${i.qty} returning code`).length) gone = true
      await tx`update orders set held = true, memo = ${gone ? 'Paid late. Check the stock of each piece before packing.' : ''} where id = ${r.id}`
    }
    return r
  })
  if (row) {
    await placed((await withItems([row]))[0])
    revalidatePath('/', 'layout')
  }
  const [o] = await sql<{ no: string; key: string }[]>`select no, key from orders where rzp_order = ${rzpOrder}`
  return o
}
export async function refund(o: Order) {
  const k = await payKeys(), [r] = await sql`select rzp_payment from orders where id = ${o.id}`
  if (!k || !r.rzp_payment) throw new Stop('This order was not paid online, so send the money back by UPI or bank.')
  const res = await fetch(`${api}/payments/${r.rzp_payment}/refund`, { method: 'POST', headers: { authorization: auth(k), 'content-type': 'application/json' }, body: JSON.stringify({ amount: o.total * 100 }), signal: AbortSignal.timeout(15000) })
  if (!res.ok) throw new Stop('Razorpay did not accept the refund. Please check it in your Razorpay account.')
}
