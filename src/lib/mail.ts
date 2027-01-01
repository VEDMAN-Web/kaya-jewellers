import 'server-only'
import nodemailer from 'nodemailer'
import { sql } from './db'
import { open } from './lock'

type Box = { host: string; port: number; user: string; pass: string; from: string }
export async function mailbox(): Promise<Box | null> {
  const [r] = await sql<{ value: Box }[]>`select value from settings where key = 'mail'`
  return r?.value?.user && r.value.pass ? { ...r.value, pass: open(r.value.pass) } : null
}
const esc = (t: string) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const page = (head: string, lines: string[], button?: [string, string]) =>
  `<div style="background:#F3F1E9;padding:24px;font:16px/25px Arial,sans-serif;color:#1C2B25"><div style="max-width:560px;margin:auto;background:#fff;border:1px solid #D3A652"><div style="background:#0E211B;padding:16px 24px;color:#F6D994;font:22px Georgia,serif">Kaya Jewellery</div><div style="padding:22px 24px 26px"><h1 style="margin:0 0 12px;font:24px/30px Georgia,serif;color:#0E3B2C">${esc(head)}</h1>${lines.map((l) => `<p style="margin:0 0 10px">${esc(l)}</p>`).join('')}${button ? `<p style="margin:18px 0 0"><a href="${esc(button[1])}" style="display:inline-block;padding:11px 22px;background:#0E3B2C;color:#FFF3D6;text-decoration:none;font-weight:bold">${esc(button[0])}</a></p>` : ''}</div></div></div>`

/** Puts a mail in the queue and tries to send it. If the mailbox is not connected yet, it waits there. */
export async function mail(to: string, subject: string, lines: string[], button?: [string, string]) {
  await sql`insert into outbox (to_mail, subject, html) values (${to}, ${subject}, ${page(subject, lines, button)})`
  void flush()
}
let busy = false
export async function flush() {
  if (busy) return
  busy = true
  try {
    const box = await mailbox()
    if (!box) return
    const post = nodemailer.createTransport({ host: box.host, port: box.port, secure: box.port === 465, auth: { user: box.user, pass: box.pass } })
    const rows = await sql`select id, to_mail, subject, html from outbox where status = 'wait' and tries < 5 and at > now() - interval '3 days' order by id limit 20`
    for (const m of rows)
      try {
        await post.sendMail({ from: `"${box.from || 'Kaya Jewellery'}" <${box.user}>`, to: m.to_mail, subject: m.subject, html: m.html })
        await sql`update outbox set status = 'sent', html = '', error = '' where id = ${m.id}`
      } catch (e) {
        await sql`update outbox set tries = tries + 1, error = ${String((e as Error).message).slice(0, 300)} where id = ${m.id}`
      }
  } catch (e) {
    console.error('mail', e)
  } finally {
    busy = false
  }
}
export async function tryBox(box: Box) {
  const post = nodemailer.createTransport({ host: box.host, port: box.port, secure: box.port === 465, auth: { user: box.user, pass: box.pass }, connectionTimeout: 12000 })
  await post.verify()
}
