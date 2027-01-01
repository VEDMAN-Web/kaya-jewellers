'use server'
import { sql } from '@/lib/db'
import { begin, customer, end, ip } from '@/lib/who'
import { clearTries, hashPass, samePass, sha, tooMany } from '@/lib/lock'
import { flush, mail, mailbox } from '@/lib/mail'
import { cancel, clean, createOrder, orderByNo, paid, payKeys, signed, startPay, Stop, type Want } from '@/lib/orders'
import { settings } from '@/lib/data'
import { savePhotos } from '@/lib/upload'
import { need, ten } from '@/lib/words'
import type { Address, Order } from '@/lib/types'

type Fields = Record<string, string>
type Out = { ok?: boolean; bad?: Record<string, string>; error?: string }
const SLOW = 'Too many tries. Please wait ten minutes and try again.'
const cut = (o: Fields, keys: string[], max = 200) => Object.fromEntries(keys.map((k) => [k, String(o?.[k] ?? '').trim().slice(0, max)]))
const DUMMY = '00000000000000000000000000000000:' + '00'.repeat(64)

/** Orders made earlier without an account, with the same email, join the account once the email is proven by a code. */
export async function signIn(f: Fields): Promise<Out> {
  const v = cut(f, ['email', 'pass']), bad = need(v, ['email', 'pass'])
  if (Object.keys(bad).length) return { bad }
  const who = 'in:' + v.email.toLowerCase(), from = 'in:' + (await ip())
  if (tooMany(who, 8, 10) || tooMany(from, 30, 10)) return { error: SLOW }
  const [c] = await sql`select id, pass from customers where email = ${v.email.toLowerCase()}`
  if (!(await samePass(v.pass, c?.pass || DUMMY)) || !c) return { error: 'The email or the password is wrong.' }
  clearTries(who)
  await sql`update customers set seen = now() where id = ${c.id}`
  await begin('c', c.id)
  return { ok: true }
}
export async function signUp(f: Fields): Promise<Out> {
  const v = cut(f, ['name', 'email', 'phone', 'pass']), bad = need(v, ['name', 'email', 'phone', 'pass'])
  if (Object.keys(bad).length) return { bad }
  if (tooMany('up:' + (await ip()), 12, 60)) return { error: SLOW }
  const [c] = await sql`insert into customers (name, email, phone, pass) values (${v.name}, ${v.email.toLowerCase()}, ${ten(v.phone)}, ${await hashPass(v.pass)}) on conflict (email) do nothing returning id`
  if (!c) return { bad: { email: 'This email already has an account. Please sign in.' } }
  await begin('c', c.id)
  return { ok: true }
}
export async function signOut() { await end('c') }

export async function sendCode(f: Fields): Promise<Out> {
  const v = cut(f, ['email']), bad = need(v, ['email']), email = v.email.toLowerCase()
  if (Object.keys(bad).length) return { bad }
  if (tooMany('code:' + email, 4, 30) || tooMany('code:' + (await ip()), 12, 30)) return { error: SLOW }
  if (!(await mailbox())) return { error: 'We cannot send emails right now. Please call us and we will help you sign in.' }
  const [c] = await sql`select id from customers where email = ${email}`
  if (c) {
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, '0')
    await sql`insert into codes (email, hash, ends) values (${email}, ${sha(email + code)}, now() + interval '10 minutes') on conflict (email) do update set hash = excluded.hash, tries = 0, ends = excluded.ends`
    await mail(email, `${code} is your Kaya Jewellery code`, [`Type ${code} to set a new password. It works for 10 minutes.`, 'If you did not ask for this, you can ignore this email.'])
  }
  return { ok: true }
}
export async function newPass(f: Fields): Promise<Out> {
  const v = cut(f, ['email', 'code', 'pass']), bad = need(v, ['code', 'pass']), email = v.email.toLowerCase()
  if (Object.keys(bad).length) return { bad }
  const [r] = await sql`update codes set tries = tries + 1 where email = ${email} and ends > now() and tries < 6 returning hash`
  if (!r || r.hash !== sha(email + v.code.replace(/\D/g, ''))) return { bad: { code: 'This code is wrong or too old' } }
  const [c] = await sql`update customers set pass = ${await hashPass(v.pass)}, seen = now() where email = ${email} returning id`
  await sql`delete from codes where email = ${email}`
  await sql`delete from sessions where kind = 'c' and ref = ${c.id}`
  await sql`update orders set customer_id = ${c.id} where email = ${email} and customer_id is null`
  await begin('c', c.id)
  return { ok: true }
}

const ADDR = ['name', 'phone', 'house', 'area', 'city', 'state', 'pin']
export async function saveAddress(f: Fields): Promise<Out> {
  const me = await customer()
  if (!me) return { error: 'Please sign in again.' }
  const v = cut(f, ADDR), bad = need(v, ADDR)
  if (Object.keys(bad).length) return { bad }
  const [{ n }] = await sql`select count(*)::int n from addresses where customer_id = ${me.id}`
  if (n >= 12) return { error: 'You can keep up to 12 addresses. Remove one first.' }
  await sql`insert into addresses ${sql({ ...v, phone: ten(v.phone), customer_id: me.id, main: n === 0 } as never)}`
  return { ok: true }
}
export async function dropAddress(id: number) {
  const me = await customer()
  if (me) {
    await sql`delete from addresses where id = ${Number(id)} and customer_id = ${me.id}`
    await sql`update addresses set main = true where id = (select id from addresses where customer_id = ${me.id} order by main desc, id limit 1)`
  }
}
export async function mainAddress(id: number) {
  const me = await customer()
  if (me) await sql`update addresses set main = (id = ${Number(id)}) where customer_id = ${me.id} and exists (select 1 from addresses where id = ${Number(id)} and customer_id = ${me.id})`
}
export async function saveMe(f: Fields): Promise<Out> {
  const me = await customer()
  if (!me) return { error: 'Please sign in again.' }
  const v = cut(f, ['name', 'phone']), bad = need(v, ['name', 'phone'])
  if (Object.keys(bad).length) return { bad }
  await sql`update customers set name = ${v.name}, phone = ${ten(v.phone)} where id = ${me.id}`
  return { ok: true }
}
export async function changePass(f: Fields): Promise<Out> {
  const me = await customer()
  if (!me) return { error: 'Please sign in again.' }
  if (need({ pass: f.p2 }, ['pass']).pass) return { bad: { p2: 'At least 8 letters or numbers' } }
  if (tooMany('pw:' + me.id, 8, 10)) return { error: SLOW }
  const [c] = await sql`select pass from customers where id = ${me.id}`
  if (!(await samePass(String(f.p1 || ''), c.pass))) return { bad: { p1: 'This is not your current password' } }
  await sql`update customers set pass = ${await hashPass(String(f.p2))} where id = ${me.id}`
  await sql`delete from sessions where kind = 'c' and ref = ${me.id}`
  await begin('c', me.id)
  return { ok: true }
}
export async function saveHearts(codes: string[]) {
  const me = await customer()
  if (me && Array.isArray(codes)) await sql`update customers set saved = ${codes.filter((c) => typeof c === 'string').slice(0, 200)} where id = ${me.id}`
}

export type Placed = Out & { no?: string; k?: string; pay?: { key: string; order: string; amount: number; name: string; email: string; phone: string } }
export async function placeOrder(input: { cart: Want[]; coupon: string; email: string; addressId: number | null; address: Fields; note: string; pay: string; keep: boolean }): Promise<Placed> {
  const me = await customer(), email = String(input.email || '').trim().toLowerCase().slice(0, 200), want = clean(input.cart)
  let bad = need({ email }, ['email']), addr: Omit<Address, 'id' | 'main'> | undefined
  if (me && input.addressId) [addr] = await sql<Address[]>`select name, phone, house, area, city, state, pin from addresses where id = ${Number(input.addressId)} and customer_id = ${me.id}`
  if (!addr) {
    const v = cut(input.address, ADDR)
    bad = { ...bad, ...need(v, ADDR) }
    addr = { ...v, phone: ten(v.phone) } as Omit<Address, 'id' | 'main'>
  }
  if (Object.keys(bad).length) return { bad }
  if (!want.length) return { error: 'Your cart is empty.' }
  if (tooMany('order:' + (await ip()), 15, 30)) return { error: SLOW }
  const online = input.pay === 'online'
  if (online && !(await payKeys())) return { error: 'Online payment is not ready yet. Please choose cash on delivery.' }
  try {
    const o = await createOrder({ want, coupon: String(input.coupon || '').trim(), email, addr, note: String(input.note || '').trim().slice(0, 300), pay: online ? 'online' : 'cod', customerId: me?.id ?? null })
    if (me && !input.addressId && input.keep) await saveAddress(addr as unknown as Fields)
    if (!online) return { ok: true, no: o.no, k: o.key }
    const p = await startPay(o)
    return { ok: true, pay: { ...p, amount: o.total * 100, name: addr.name, email, phone: addr.phone } }
  } catch (e) {
    if (e instanceof Stop) return { error: e.message }
    console.error('order', e)
    return { error: 'Something went wrong and the order was not placed. Please try again.' }
  }
}
export async function confirmPay(r: { order: string; payment: string; sign: string }): Promise<Placed> {
  const k = await payKeys()
  if (!k || !signed(k.secret, `${r.order}|${r.payment}`, String(r.sign || ''))) return { error: 'We could not check this payment. If money has left your account, please call us.' }
  const o = await paid(String(r.order), String(r.payment))
  return o ? { ok: true, no: o.no, k: o.key } : { error: 'We could not find this order. Please call us.' }
}

/** Only the owner of the order, or someone with its private link, may act on it. */
async function mine(no: string, k: string): Promise<Order | null> {
  const o = await orderByNo(String(no)), me = await customer()
  return o && ((me && o.customer_id === me.id) || (k && k === o.key)) ? o : null
}
export async function cancelOrder(no: string, k: string): Promise<Out> {
  const o = await mine(no, k)
  if (!o || o.pay !== 'cod' || o.stage !== 0) return { error: 'This order can no longer be cancelled.' }
  return (await cancel(o.id, 'Customer')) ? { ok: true } : { error: 'This order can no longer be cancelled.' }
}
export async function sendReview(no: string, k: string, code: string, rating: number, text: string): Promise<Out> {
  const o = await mine(no, k)
  if (!o || o.stage !== 4 || !o.items.some((i) => i.code === code) || !(rating >= 1 && rating <= 5)) return { error: 'You can review a piece after it is delivered.' }
  await sql`insert into reviews (code, order_id, name, rating, text) select ${code}, ${o.id}, ${o.name.split(' ')[0]}, ${Math.round(rating)}, ${String(text || '').trim().slice(0, 1000)} where exists (select 1 from products where code = ${code}) on conflict do nothing`
  return { ok: true }
}
export async function sendProblem(form: FormData): Promise<Out> {
  const o = await mine(String(form.get('no')), String(form.get('k') || '')), kind = String(form.get('kind')), { shop, alerts } = await settings()
  if (!o || o.stage !== 4 || !['Damaged', 'Wrong piece', 'Something missing'].includes(kind)) return { error: 'We could not send this. Please call us.' }
  if (Date.now() - new Date(o.stamps[4]).getTime() > shop.hours * 36e5) return { error: `A problem can be reported within ${shop.hours} hours of delivery. Please call us.` }
  if (tooMany('problem:' + o.id, 5, 60)) return { error: SLOW }
  let photos: string[]
  try { photos = await savePhotos(form.getAll('photos') as File[], 4, 'Problem ' + o.no) } catch (e) { return { error: (e as Error).message } }
  await sql`insert into problems (order_id, kind, text, photos) values (${o.id}, ${kind}, ${String(form.get('text') || '').trim().slice(0, 1000)}, ${photos})`
  if (alerts.problem && alerts.mail) await mail(alerts.mail, `Problem with order ${o.no}: ${kind.toLowerCase()}`, [o.name + ' reported a problem.'], ['Open it', `${process.env.SITE_URL}/admin/problems`])
  return { ok: true }
}
export async function sendEnquiry(kind: 'trade' | 'contact', f: Fields): Promise<Out> {
  const v = { ...cut(f, ['name', 'phone', 'email', 'shop', 'city', 'ord']), ...cut(f, ['msg'], 2000) } as Fields, bad = need(v, ['name', 'phone', ...(v.email ? ['email'] : [])])
  if (Object.keys(bad).length) return { bad }
  if (f.web) return { ok: true }
  if (tooMany('enq:' + (await ip()), 6, 60)) return { error: SLOW }
  await sql`insert into enquiries ${sql({ kind: kind === 'trade' ? 'trade' : 'contact', ...v, phone: ten(v.phone) } as never)}`
  const { alerts } = await settings()
  if (alerts.enquiry && alerts.mail) await mail(alerts.mail, kind === 'trade' ? `Wholesale enquiry from ${v.shop || v.name}` : `Message from ${v.name}`, [`${v.name}, ${v.phone}${v.city ? ', ' + v.city : ''}`, v.msg || 'No message'], ['Open enquiries', `${process.env.SITE_URL}/admin/enquiries`])
  return { ok: true }
}
export async function findOrder(no: string, phone: string): Promise<Order | null> {
  if (tooMany('track:' + (await ip()), 20, 10)) return null
  const o = await orderByNo(String(no))
  if (!o || o.phone !== ten(String(phone))) return null
  void flush()
  return { ...o, email: '', memo: '', key: '', id: 0, customer_id: null, note: '', addr: { ...o.addr, house: '', area: '' } }
}
