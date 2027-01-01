import { sql } from '@/lib/db'
import { sha } from '@/lib/lock'
import { Start } from './form'

/** The owner's first visit: a link that works once and for two days, to choose a password. */
export default async function Page({ searchParams }: { searchParams: Promise<{ t?: string }> }) {
  const t = String((await searchParams).t || ''), [r] = t ? await sql`select s.login, s.name from codes c join staff s on c.email = 'start:' || s.login where c.hash = ${sha(t)} and c.ends > now() and s.active` : []
  return <Start t={r ? t : ''} login={r?.login || ''} name={r?.name || ''} />
}
