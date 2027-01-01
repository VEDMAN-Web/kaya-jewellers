import { settings } from '@/lib/data'
import { sql } from '@/lib/db'
import { guard } from '@/lib/guard'
import { Settings } from './view'

export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  await guard('settings')
  const [s, keys, [q]] = await Promise.all([settings(), sql`select key, value from settings where key in ('pay', 'mail')`, sql`select count(*) filter (where status = 'wait')::int wait, count(*) filter (where status = 'sent' and at > now() - interval '28 days')::int sent, (select error from outbox where error <> '' and status = 'wait' order by id desc limit 1) error from outbox`]), pay = keys.find((k) => k.key === 'pay')?.value, mail = keys.find((k) => k.key === 'mail')?.value
  // The secrets themselves never leave the server. The page only learns if they are there.
  return <Settings tab={(await searchParams).t || 'biz'} first={{ business: s.business, shop: s.shop, top: s.top, alerts: s.alerts, messages: s.messages }} pay={{ id: pay?.id || '', secret: !!pay?.secret, hook: !!pay?.hook }} mail={{ host: mail?.host || 'smtp.gmail.com', port: String(mail?.port || 465), user: mail?.user || '', from: mail?.from || s.business.name, on: !!mail?.pass }} out={{ wait: q.wait, sent: q.sent, error: q.error || '' }} site={process.env.SITE_URL || ''} />
}
