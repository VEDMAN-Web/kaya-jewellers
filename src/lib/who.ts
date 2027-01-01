import 'server-only'
import { cache } from 'react'
import { cookies, headers } from 'next/headers'
import { sql } from './db'
import { sha, token } from './lock'

export type Customer = { id: number; name: string; email: string; phone: string; saved: string[] }
export type Staff = { id: number; name: string; login: string; role: Role }
export type Role = 'Owner' | 'Orders' | 'Catalogue'
/** What each role may open. Owner may open everything. */
export const PARTS: Record<Exclude<Role, 'Owner'>, string[]> = {
  Orders: ['dashboard', 'orders', 'customers', 'enquiries', 'problems', 'visitors'],
  Catalogue: ['dashboard', 'designs', 'photos', 'filters', 'reviews', 'home', 'pages', 'google', 'report'],
}
export const may = (s: Staff, part: string) => s.role === 'Owner' || PARTS[s.role].includes(part)

const NAME = { c: 'kaya_c', s: 'kaya_s' }, DAYS = { c: 60, s: 7 }
export async function begin(kind: 'c' | 's', ref: number) {
  const t = token(), ends = new Date(Date.now() + DAYS[kind] * 864e5)
  await sql`delete from sessions where ends < now()`
  await sql`insert into sessions (hash, kind, ref, ends) values (${sha(t)}, ${kind}, ${ref}, ${ends})`
  ;(await cookies()).set(NAME[kind], t, { httpOnly: true, sameSite: 'lax', secure: (process.env.SITE_URL || '').startsWith('https'), path: '/', expires: ends })
}
export async function end(kind: 'c' | 's') {
  const jar = await cookies(), t = jar.get(NAME[kind])?.value
  if (t) await sql`delete from sessions where hash = ${sha(t)}`
  jar.delete(NAME[kind])
}
export const customer = cache(async (): Promise<Customer | null> => {
  const t = (await cookies()).get(NAME.c)?.value
  if (!t) return null
  const [r] = await sql<Customer[]>`select c.id, c.name, c.email, c.phone, c.saved from sessions s join customers c on c.id = s.ref where s.hash = ${sha(t)} and s.kind = 'c' and s.ends > now()`
  return r || null
})
export const staff = cache(async (): Promise<Staff | null> => {
  const t = (await cookies()).get(NAME.s)?.value
  if (!t) return null
  const [r] = await sql<Staff[]>`select p.id, p.name, p.login, p.role from sessions s join staff p on p.id = s.ref where s.hash = ${sha(t)} and s.kind = 's' and s.ends > now() and p.active`
  return r || null
})
export const ip = async () => (await headers()).get('x-real-ip') || 'local'
