import 'server-only'
import { createCipheriv, createDecipheriv, createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const key = () => createHash('sha256').update(process.env.APP_KEY || '').digest()
/** Locks a secret before it is saved, so a copy of the database alone does not give it away. */
export function seal(text: string) {
  if (!process.env.APP_KEY) throw new Error('APP_KEY is missing')
  const iv = randomBytes(12), c = createCipheriv('aes-256-gcm', key(), iv), body = Buffer.concat([c.update(text, 'utf8'), c.final()])
  return [iv, c.getAuthTag(), body].map((b) => b.toString('base64url')).join('.')
}
export function open(box: string) {
  const [iv, tag, body] = box.split('.').map((x) => Buffer.from(x, 'base64url')), d = createDecipheriv('aes-256-gcm', key(), iv)
  d.setAuthTag(tag)
  return Buffer.concat([d.update(body), d.final()]).toString('utf8')
}
export const sha = (t: string) => createHash('sha256').update(t).digest('hex')
export const token = () => randomBytes(32).toString('base64url')
const hashOf = (pass: string, salt: Buffer) => new Promise<Buffer>((ok, no) => scrypt(pass, salt, 64, (e, k) => (e ? no(e) : ok(k))))
export async function hashPass(pass: string) {
  const salt = randomBytes(16)
  return salt.toString('hex') + ':' + (await hashOf(pass, salt)).toString('hex')
}
export async function samePass(pass: string, saved: string) {
  const [salt, want] = saved.split(':'), got = await hashOf(pass, Buffer.from(salt, 'hex'))
  return timingSafeEqual(got, Buffer.from(want, 'hex'))
}

const seen = new Map<string, { n: number; ends: number }>()
/** True when this key has been used too often. One program serves the site, so memory is enough. */
export function tooMany(name: string, max: number, minutes: number) {
  const now = Date.now(), r = seen.get(name)
  if (seen.size > 5000) for (const [k, v] of seen) if (v.ends < now) seen.delete(k)
  if (!r || r.ends < now) { seen.set(name, { n: 1, ends: now + minutes * 6e4 }); return false }
  return ++r.n > max
}
export const clearTries = (name: string) => seen.delete(name)
