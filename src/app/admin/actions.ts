'use server'
import { revalidatePath } from 'next/cache'
import { sql } from '@/lib/db'
import { begin, end, ip, may, staff, type Role, type Staff } from '@/lib/who'
import { clearTries, hashPass, samePass, seal, tooMany, token } from '@/lib/lock'
import { flush, mail, tryBox } from '@/lib/mail'
import { cancel, orderByNo, refund, stageMail, Stop } from '@/lib/orders'
import { dropPhoto, savePhotos } from '@/lib/upload'
import { inr, STAGES } from '@/lib/words'

type Res = { error?: string; ok?: boolean }
const DUMMY = '00000000000000000000000000000000:' + '00'.repeat(64)
/** Every change starts here: who is it, and may this person touch this part? */
async function gate(part: string): Promise<Staff> {
  const me = await staff()
  if (!me || !may(me, part)) throw new Error('Not allowed')
  return me
}
const note = (me: Staff, text: string) => sql`insert into audit (who, text) values (${me.name}, ${text.slice(0, 300)})`
const fresh = () => revalidatePath('/', 'layout')
const str = (v: unknown, max = 300) => String(v ?? '').trim().slice(0, max)
const int = (v: unknown, lo = 0, hi = 1e7) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo }

export async function login(f: { login: string; pass: string }): Promise<Res> {
  const id = str(f.login, 60).toLowerCase(), pass = String(f.pass || '').slice(0, 200), a = 'staff:' + id, b = 'staff:' + (await ip())
  if (!id || !pass) return { error: 'Type your ID and password.' }
  if (tooMany(a, 8, 15) || tooMany(b, 25, 15)) return { error: 'Too many tries. Please wait fifteen minutes.' }
  const [r] = await sql`select id, pass, active from staff where login = ${id}`
  if (!(await samePass(pass, r?.pass || DUMMY)) || !r || !r.active) return { error: 'The ID or the password is wrong.' }
  clearTries(a)
  await sql`update staff set seen = now() where id = ${r.id}`
  await begin('s', r.id)
  return { ok: true }
}
export async function logout() { await end('s') }
export async function myPass(f: { old: string; now: string }): Promise<Res> {
  const me = await staff()
  if (!me) return { error: 'Please sign in again.' }
  if (String(f.now || '').length < 10) return { error: 'Use at least 10 letters or numbers.' }
  if (tooMany('mine:' + me.id, 8, 15)) return { error: 'Too many tries. Please wait fifteen minutes.' }
  const [r] = await sql`select pass from staff where id = ${me.id}`
  if (!(await samePass(String(f.old || ''), r.pass))) return { error: 'The old password is wrong.' }
  await sql`update staff set pass = ${await hashPass(f.now)} where id = ${me.id}`
  await sql`delete from sessions where kind = 's' and ref = ${me.id}`
  await begin('s', me.id)
  await note(me, 'changed their own password')
  return { ok: true }
}

// Orders
export async function setStage(no: string, stage: number): Promise<Res> {
  const me = await gate('orders'), o = await orderByNo(no), to = int(stage, 0, 4)
  if (!o || o.stage < 0) return { error: 'This order is cancelled.' }
  if (to === o.stage) return {}
  const stamps = Object.fromEntries(Object.entries(o.stamps).filter(([k]) => Number(k) <= to))
  for (let i = o.stage + 1; i <= to; i++) stamps[i] = new Date().toISOString()
  await sql`update orders set stage = ${to}, stamps = ${sql.json(stamps)}, paid = ${to === 4 && o.pay === 'cod' ? 'paid' : o.pay === 'cod' && o.paid === 'paid' ? 'due' : o.paid} where id = ${o.id}`
  await sql`insert into order_log (order_id, by_name, text) values (${o.id}, ${me.name}, ${'Moved to ' + STAGES[to]})`
  await note(me, `moved order ${o.no} to ${STAGES[to]}`)
  if (to > o.stage) await stageMail({ ...o, stage: to })
  return {}
}
export async function saveOrder(no: string, f: { courier: string; awb: string; link: string; memo: string; eta: string }): Promise<Res> {
  const me = await gate('orders'), o = await orderByNo(no)
  if (!o) return { error: 'This order is not here any more.' }
  if (f.link && !/^https:\/\/\S+$/.test(f.link)) return { error: 'The tracking link must start with https://' }
  const eta = /^\d{4}-\d\d-\d\d$/.test(f.eta) ? f.eta : null
  await sql`update orders set courier = ${str(f.courier, 60)}, awb = ${str(f.awb, 60)}, link = ${str(f.link, 400)}, memo = ${str(f.memo, 1000)}, eta = coalesce(${eta}::date, eta) where id = ${o.id}`
  if (f.awb !== o.awb && f.awb) await sql`insert into order_log (order_id, by_name, text) values (${o.id}, ${me.name}, ${'Tracking number added: ' + str(f.awb, 60)})`
  return {}
}
export async function cancelIt(no: string): Promise<Res> {
  const me = await gate('orders'), o = await orderByNo(no)
  if (!o || !(await cancel(o.id, me.name))) return { error: 'Only an order that is not shipped yet can be cancelled.' }
  await note(me, `cancelled order ${o.no}`)
  await mail(o.email, `Your order ${o.no} is cancelled`, [`Namaste ${o.name},`, 'Your order has been cancelled.', ...(o.pay === 'online' && o.paid === 'paid' ? ['We will send your money back to the same account.'] : [])])
  return {}
}
export async function refundIt(no: string): Promise<Res> {
  const me = await staff(), o = await orderByNo(no)
  if (!me || me.role !== 'Owner') return { error: 'Only the owner can send money back.' }
  if (!o || o.paid !== 'paid') return { error: 'There is no payment to send back.' }
  const [r] = await sql`update orders set paid = 'refunded' where id = ${o.id} and paid = 'paid' returning id`
  if (!r) return { error: 'This money has already been sent back.' }
  try { await refund(o) } catch (e) { await sql`update orders set paid = 'paid' where id = ${o.id}`; return { error: e instanceof Stop ? e.message : 'The refund did not go through. Please try again.' } }
  await sql`insert into order_log (order_id, by_name, text) values (${o.id}, ${me.name}, ${'Money sent back: ' + inr(o.total)})`
  await note(me, `sent back ${inr(o.total)} for order ${o.no}`)
  await mail(o.email, `Money sent back for order ${o.no}`, [`Namaste ${o.name},`, `We have sent ${inr(o.total)} back to the account you paid from. Banks usually take five to seven working days.`])
  return {}
}

// Designs
type Draft = Record<string, unknown> & { from: string; code: string; name: string; photos: string[]; tone: string[]; stone: string[]; box: string[]; live: boolean }
const slugOf = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const list = (v: unknown, max = 12) => (Array.isArray(v) ? v.map((x) => str(x, 120)).filter(Boolean).slice(0, max) : [])
export async function saveDesign(d: Draft): Promise<Res & { code?: string }> {
  const me = await gate('designs'), code = str(d.code, 20).toUpperCase().replace(/[^A-Z0-9-]/g, ''), name = str(d.name, 90), price = int(d.price), mrp = int(d.mrp)
  if (!code || !name) return { error: 'Type the design name and code.' }
  if (d.live && (!price || !list(d.photos).length)) return { error: 'Add a photo and a price before you show this design.' }
  if (mrp && mrp < price) return { error: 'The old price must be higher than the price.' }
  const [same] = await sql`select code from products where code = ${code}`
  if (same && code !== d.from) return { error: `The code ${code} is already used by another design.` }
  const row = { code, name, slug: slugOf(name + ' ' + code), cat: str(d.cat, 60), typ: str(d.typ, 60), occ: str(d.occ, 60), tone: list(d.tone), stone: list(d.stone), box: list(d.box), set_text: str(d.set_text, 160), look: str(d.look, 160), d: str(d.d, 2000), wear: str(d.wear, 1000), price, mrp: mrp || null, stock: int(d.stock, 0, 1e5), photos: list(d.photos), velvet: int(d.velvet, 0, 5), rank: int(d.rank, 0, 1e5), live: !!d.live, seo_title: str(d.seo_title, 120), seo_desc: str(d.seo_desc, 260), edited: new Date() }
  if (d.from) await sql`update products set ${sql(row)} where code = ${d.from}`
  else await sql`insert into products ${sql(row)}`
  await note(me, `${d.from ? 'changed' : 'added'} the design ${name}`)
  fresh()
  return { ok: true, code }
}
export async function dropDesign(code: string): Promise<Res> {
  const me = await gate('designs'), [r] = await sql`delete from products where code = ${code} returning name`
  if (r) await note(me, `deleted the design ${r.name}`)
  fresh()
  return {}
}
export async function showDesigns(codes: string[], on: boolean): Promise<Res> {
  const me = await gate('designs'), c = list(codes, 500)
  if (!c.length) return {}
  const rows = on ? await sql`update products set live = true where code in ${sql(c)} and price > 0 and cardinality(photos) > 0 returning code` : await sql`update products set live = false where code in ${sql(c)} returning code`
  await note(me, `${on ? 'showed' : 'hid'} ${c.length === 1 ? c[0] : c.length + ' designs'}`)
  fresh()
  return rows.length < c.length ? { error: 'A design needs a photo and a price before it can be shown.' } : {}
}
export async function setStock(code: string, n: number): Promise<Res> {
  const me = await gate('designs')
  await sql`update products set stock = ${int(n, 0, 1e5)} where code = ${code}`
  await note(me, `set the stock of ${code} to ${int(n, 0, 1e5)}`)
  fresh()
  return {}
}
export async function addPhotos(f: FormData): Promise<Res & { refs?: string[] }> {
  const me = await staff()
  if (!me || !(may(me, 'designs') || may(me, 'photos'))) return { error: 'Not allowed' }
  try { return { refs: await savePhotos(f.getAll('photos') as File[], 12, str(f.get('alt'), 120)) } } catch (e) { return { error: (e as Error).message } }
}
export async function savePhoto(ref: string, alt: string): Promise<Res> { await gate('photos'); await sql`update media set alt = ${str(alt, 200)} where ref = ${ref}`; return {} }
export async function deletePhoto(ref: string): Promise<Res> {
  const me = await gate('photos'), [u] = await sql`select (select count(*) from products where ${ref} = any (photos))::int + (select count(*) from problems where ${ref} = any (photos))::int + (select count(*) from settings where value::text like ${'%' + ref + '%'})::int n`
  if (u.n) return { error: 'This photo is still used on the website. Take it out there first.' }
  await dropPhoto(ref); await note(me, 'deleted a photo')
  return {}
}

// Website words and settings
const PART: Record<string, string> = { home: 'home', pages: 'pages', faq: 'pages', policies: 'pages', filters: 'filters', collections: 'filters', seo: 'google', business: 'settings', shop: 'settings', top: 'settings', alerts: 'settings', messages: 'settings' }
const NAME: Record<string, string> = { home: 'the home page', pages: 'page words', faq: 'questions', policies: 'a policy', filters: 'the filters', collections: 'the filters', seo: 'the Google listing', business: 'business details', shop: 'delivery settings', top: 'the top line', alerts: 'alerts', messages: 'WhatsApp messages' }
const SHOP: Record<string, [number, number]> = { free: [0, 1e6], fee: [0, 5000], pack: [0, 60], min: [1, 60], max: [1, 90], codMax: [0, 1e6], hours: [1, 720] }
export async function saveSettings(all: Record<string, unknown>): Promise<Res> {
  let who: Staff | undefined
  for (const [key, value] of Object.entries(all)) {
    if (!PART[key] || !value || typeof value !== 'object' || JSON.stringify(value).length > 2e5) return { error: 'This could not be saved.' }
    who = await gate(PART[key])
    const v = value as Record<string, unknown>
    if (key === 'shop') for (const [k, [a, b]] of Object.entries(SHOP)) v[k] = int(v[k], a, b)
    if (key === 'business' && !/^[\d\s+-]{10,16}$/.test(String(v.phone))) return { error: 'Please check the phone number.' }
    if (key === 'business') v.whatsapp = String(v.phone).replace(/\D/g, '').replace(/^(\d{10})$/, '91$1')
    const [old] = await sql`select value from settings where key = ${key}`
    const shape = (x: unknown) => (Array.isArray(x) ? 'list' : typeof x)
    if (old && (shape(old.value) !== shape(value) || Object.keys(old.value).some((k) => !Array.isArray(old.value) && !(k in v) && key !== 'collections'))) return { error: 'This could not be saved. Reload the page and try again.' }
    await sql`update settings set value = ${sql.json(value as never)}, at = now() where key = ${key}`
  }
  if (who) await note(who, 'changed ' + [...new Set(Object.keys(all).map((k) => NAME[k]))].join(' and '))
  fresh()
  return {}
}
/** Renames an option everywhere it is used, so no design falls out of the filters. */
export async function renameOption(group: string, from: string, to: string): Promise<Res> {
  const me = await gate('filters'), a = str(from, 60), b = str(to, 60)
  if (!b || a === b) return {}
  if (group === 'tone' || group === 'stone') await sql`update products set ${sql(group)} = array_replace(${sql(group)}, ${a}, ${b}) where ${a} = any (${sql(group)})`
  else if (['cat', 'typ', 'occ'].includes(group)) await sql`update products set ${sql(group)} = ${b} where ${sql(group)} = ${a}`
  else return { error: 'This could not be saved.' }
  await note(me, `renamed the filter ${a} to ${b}`)
  return {}
}
export async function savePay(f: { id: string; secret: string; hook: string }): Promise<Res> {
  const me = await gate('settings'), [old] = await sql`select value from settings where key = 'pay'`, id = str(f.id, 60)
  if (id && !/^rzp_(test|live)_\w+$/.test(id)) return { error: 'The Key ID starts with rzp_live_ or rzp_test_. Please check it.' }
  if (id && !f.secret && !old?.value?.secret) return { error: 'Type the Key Secret too.' }
  const v = id ? { id, secret: f.secret ? seal(str(f.secret, 200)) : old!.value.secret, hook: f.hook ? seal(str(f.hook, 200)) : old?.value?.hook || '' } : { id: '', secret: '', hook: '' }
  await sql`insert into settings (key, value) values ('pay', ${sql.json(v)}) on conflict (key) do update set value = excluded.value, at = now()`
  await note(me, id ? 'changed the online payment keys' : 'switched off online payment')
  return {}
}
export async function saveMail(f: { host: string; port: string; user: string; pass: string; from: string }): Promise<Res> {
  const me = await gate('settings'), [old] = await sql`select value from settings where key = 'mail'`, user = str(f.user, 120)
  if (!user) { await sql`delete from settings where key = 'mail'`; await note(me, 'disconnected the mailbox'); return {} }
  const pass = f.pass ? f.pass.replace(/\s/g, '') : ''
  if (!pass && !old?.value?.pass) return { error: 'Type the app password too.' }
  const box = { host: str(f.host, 120) || 'smtp.gmail.com', port: int(f.port, 1, 65535) || 465, user, from: str(f.from, 80) || 'Kaya Jewellery' }
  if (pass) try { await tryBox({ ...box, pass }) } catch { return { error: 'This mailbox did not let us in. Check the email and the app password.' } }
  await sql`insert into settings (key, value) values ('mail', ${sql.json({ ...box, pass: pass ? seal(pass) : old!.value.pass })}) on conflict (key) do update set value = excluded.value, at = now()`
  await note(me, 'connected the mailbox')
  void flush()
  return {}
}

// Coupons, reviews, problems, enquiries
export async function saveCoupon(c: { code: string; kind: string; amount: string; min: string; max_uses: string; ends: string; active: boolean }): Promise<Res> {
  const me = await gate('coupons'), code = str(c.code, 24).toUpperCase().replace(/[^A-Z0-9]/g, ''), amount = int(c.amount), kind = c.kind === 'flat' ? 'flat' : 'percent'
  if (code.length < 3) return { error: 'The code needs at least 3 letters or numbers.' }
  if (!amount || (kind === 'percent' && amount > 90)) return { error: kind === 'percent' ? 'Type a percent from 1 to 90.' : 'Type the amount to take off.' }
  const row = { code, kind, amount, min: int(c.min), max_uses: c.max_uses ? int(c.max_uses, 1) : null, ends: /^\d{4}-\d\d-\d\d$/.test(c.ends) ? c.ends : null, active: !!c.active }
  await sql`insert into coupons ${sql(row)} on conflict (code) do update set kind = excluded.kind, amount = excluded.amount, min = excluded.min, max_uses = excluded.max_uses, ends = excluded.ends, active = excluded.active`
  await note(me, `saved the coupon ${code}`)
  return {}
}
export async function dropCoupon(code: string): Promise<Res> { const me = await gate('coupons'); await sql`delete from coupons where code = ${code}`; await note(me, `deleted the coupon ${code}`); return {} }
export async function setReview(id: number, status: string): Promise<Res> {
  const me = await gate('reviews')
  if (!['shown', 'hidden'].includes(status)) return { error: 'This could not be saved.' }
  const [r] = await sql`update reviews set status = ${status} where id = ${int(id)} returning code`
  if (r) await note(me, `${status === 'shown' ? 'showed' : 'hid'} a review of ${r.code}`)
  fresh()
  return {}
}
export async function setProblem(id: number, status: string, reply: string): Promise<Res> {
  const me = await gate('problems')
  if (!['new', 'replace', 'refund', 'closed'].includes(status)) return { error: 'This could not be saved.' }
  const [r] = await sql`update problems p set status = ${status}, reply = ${str(reply, 1000)} from orders o where p.id = ${int(id)} and o.id = p.order_id returning o.no, o.email, o.name, o.id`
  if (!r) return {}
  const say = { new: '', replace: 'We are sending you the right piece. You will get a new tracking number soon.', refund: 'We are returning the amount for this piece.', closed: 'We have looked at your report.' }[status]
  await sql`insert into order_log (order_id, by_name, text) values (${r.id}, ${me.name}, ${'Problem report: ' + { new: 'opened again', replace: 'sending the right piece', refund: 'returning the amount', closed: 'closed' }[status]})`
  if (say) await mail(r.email, `About your order ${r.no}`, [`Namaste ${r.name},`, say, ...(reply ? [str(reply, 1000)] : [])])
  await note(me, `answered the problem on order ${r.no}`)
  return {}
}
export async function setEnquiry(id: number, status: string, text: string): Promise<Res> {
  await gate('enquiries')
  if (!['new', 'talking', 'closed'].includes(status)) return { error: 'This could not be saved.' }
  await sql`update enquiries set status = ${status}, note = ${str(text, 2000)} where id = ${int(id)}`
  return {}
}

// Staff: only the owner
const ROLES: Role[] = ['Owner', 'Orders', 'Catalogue']
async function boss() { const me = await staff(); if (!me || me.role !== 'Owner') throw new Error('Not allowed'); return me }
const pass8 = () => token().replace(/[-_]/g, '').slice(0, 12)
export async function addStaff(f: { name: string; login: string; role: string }): Promise<Res & { pass?: string }> {
  const me = await boss(), name = str(f.name, 60), id = str(f.login, 40).toLowerCase()
  if (!name || !/^[a-z0-9._@-]{3,40}$/.test(id)) return { error: 'Type a name, and an ID of at least 3 letters or numbers.' }
  if (!ROLES.includes(f.role as Role)) return { error: 'Choose a role.' }
  const pass = pass8(), [r] = await sql`insert into staff (name, login, pass, role) values (${name}, ${id}, ${await hashPass(pass)}, ${f.role}) on conflict (login) do nothing returning id`
  if (!r) return { error: 'This ID is already used. Choose another.' }
  await note(me, `added ${name} as ${f.role}`)
  return { pass }
}
export async function changeStaff(id: number, f: { role?: string; active?: boolean }): Promise<Res> {
  const me = await boss()
  if (Number(id) === me.id) return { error: 'You cannot change your own access.' }
  if (f.role && !ROLES.includes(f.role as Role)) return { error: 'Choose a role.' }
  const [r] = await sql`update staff set role = coalesce(${f.role ?? null}, role), active = coalesce(${f.active ?? null}, active) where id = ${int(id)} returning name`
  if (f.active === false || f.role) await sql`delete from sessions where kind = 's' and ref = ${int(id)}`
  if (r) await note(me, f.active === false ? `stopped ${r.name} from signing in` : `changed the access of ${r.name}`)
  return {}
}
export async function newStaffPass(id: number): Promise<Res & { pass?: string }> {
  const me = await boss(), pass = pass8(), [r] = await sql`update staff set pass = ${await hashPass(pass)} where id = ${int(id)} and id <> ${me.id} returning name`
  if (!r) return { error: 'Use Change my password for your own account.' }
  await sql`delete from sessions where kind = 's' and ref = ${int(id)}`
  await note(me, `gave ${r.name} a new password`)
  return { pass }
}
