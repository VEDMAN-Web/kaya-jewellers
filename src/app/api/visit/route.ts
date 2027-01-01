import { sql } from '@/lib/db'
import { cityOfIp } from '@/lib/place'
import { tooMany } from '@/lib/lock'

const BOT = /bot|crawl|spider|slurp|preview|headless|lighthouse|facebookexternalhit|whatsapp|curl|wget|python/i
const from = (ref: string, host: string) => {
  let h = ''
  try { h = new URL(ref).hostname } catch {}
  return !h || h === host ? 'Typed the address' : /google\./.test(h) ? 'Google search' : /instagram/.test(h) ? 'Instagram' : /facebook|fb\./.test(h) ? 'Facebook' : /whatsapp|wa\.me/.test(h) ? 'WhatsApp link' : /bing|duckduckgo|yahoo/.test(h) ? 'Other search' : 'Other websites'
}
/** Counts visits without names or cookies. The visitor number lives in the browser tab only. */
export async function POST(r: Request) {
  const ua = r.headers.get('user-agent') || ''
  if (BOT.test(ua)) return new Response(null, { status: 204 })
  let b: Record<string, unknown>
  try { b = JSON.parse(await r.text()) } catch { return new Response(null, { status: 400 }) }
  const sid = String(b.sid || ''), path = String(b.path || '/').split('?')[0].slice(0, 120), step = Number(b.step) || 0
  if (!/^[\w-]{10,40}$/.test(sid) || path.startsWith('/admin') || tooMany('v:' + sid, 400, 30)) return new Response(null, { status: 204 })
  const device = /iPad|Tablet/i.test(ua) ? 'Tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'Phone' : 'Computer'
  const city = await cityOfIp(r.headers.get('x-real-ip') || '')
  await sql`insert into live (sid, path, device, city) values (${sid}, ${path}, ${device}, ${city}) on conflict (sid) do update set seen = now(), path = excluded.path`
  if (b.kind === 'open') {
    const code = typeof b.code === 'string' ? b.code.slice(0, 20) : null
    await sql`insert into visits (sid, path, code, src, device, back, city) values (${sid}, ${path}, ${code}, ${from(String(b.ref || ''), new URL(process.env.SITE_URL || r.url).hostname)}, ${device}, ${!!b.back}, ${city})`
    await sql`insert into steps (day, sid, step) values (current_date, ${sid}, 0) on conflict do nothing`
    if (code) await sql`insert into steps (day, sid, step) values (current_date, ${sid}, 1) on conflict do nothing`
  }
  if (step >= 1 && step <= 4) await sql`insert into steps (day, sid, step) values (current_date, ${sid}, ${step}) on conflict do nothing`
  if (b.kind === 'tap') await sql`insert into taps (day, kind, name) values (current_date, 'filter', ${String(b.name || '').slice(0, 40)}) on conflict (day, kind, name) do update set n = taps.n + 1`
  return new Response(null, { status: 204 })
}
