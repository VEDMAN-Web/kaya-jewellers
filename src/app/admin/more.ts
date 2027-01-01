'use server'
import { revalidatePath } from 'next/cache'
import { sql } from '@/lib/db'
import { hashPass, sha, tooMany } from '@/lib/lock'
import { begin, ip, may, staff } from '@/lib/who'

/** What one customer bought, for the side panel. */
export async function lookUp(phone: string, email: string) {
  const me = await staff()
  if (!me || !may(me, 'customers')) throw new Error('Not allowed')
  const who = phone ? sql`o.phone = ${String(phone)}` : sql`o.email = ${String(email)}`
  const [orders, fav] = await Promise.all([sql`select no, at, total, stage from orders o where ${who} and not draft order by at desc limit 30`, sql`select i.code, min(i.name) name, min(i.photo) photo, sum(i.qty) n from order_items i join orders o on o.id = i.order_id where ${who} and not o.draft and o.stage >= 0 group by i.code order by n desc limit 5`])
  return { orders: orders.map((o) => ({ no: o.no as string, at: (o.at as Date).toISOString(), total: o.total as number, stage: o.stage as number })), fav: fav.map((f) => ({ code: f.code as string, name: f.name as string, photo: f.photo as string })) }
}
/** Saves the words Google shows, for pages and for designs. */
export async function saveGoogle(rows: { k: string; code: string; t: string; d: string }[]) {
  const me = await staff()
  if (!me || !may(me, 'google')) throw new Error('Not allowed')
  const cut = (t: string, n: number) => String(t || '').trim().slice(0, n), seo: Record<string, { t: string; d: string }> = {}
  for (const r of rows.slice(0, 2000)) {
    if (!cut(r.t, 120)) return { error: 'Every page needs a title.' }
    if (r.code) await sql`update products set seo_title = ${cut(r.t, 120)}, seo_desc = ${cut(r.d, 260)} where code = ${r.code}`
    else if (['home', 'collection', 'wholesale', 'about', 'contact'].includes(r.k)) seo[r.k] = { t: cut(r.t, 120), d: cut(r.d, 260) }
  }
  if (Object.keys(seo).length) await sql`update settings set value = value || ${sql.json(seo)} where key = 'seo'`
  await sql`insert into audit (who, text) values (${me.name}, 'changed the Google listing')`
  revalidatePath('/', 'layout')
  return {}
}
/** Used once, from the first-visit link. */
export async function firstPass(t: string, pass: string): Promise<{ error?: string }> {
  if (tooMany('start:' + (await ip()), 20, 15)) return { error: 'Too many tries. Please wait fifteen minutes.' }
  if (String(pass || '').length < 10) return { error: 'Use at least 10 letters or numbers.' }
  const [c] = await sql`delete from codes where hash = ${sha(String(t || ''))} and email like 'start:%' and ends > now() returning email`
  if (!c) return { error: 'This link has ended. Ask for a new one.' }
  const [r] = await sql`update staff set pass = ${await hashPass(pass)}, seen = now() where login = ${c.email.slice(6)} and active returning id, name`
  if (!r) return { error: 'This link has ended. Ask for a new one.' }
  await sql`delete from sessions where kind = 's' and ref = ${r.id}`
  await begin('s', r.id)
  await sql`insert into audit (who, text) values (${r.name}, 'chose a password')`
  return {}
}
