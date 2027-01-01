import 'server-only'
import { sql } from './db'

let ready: boolean | undefined
/** City of an internet address, from a local list of Indian networks. The address itself is never saved. */
export async function cityOfIp(ip: string) {
  if (!ip) return ''
  try {
    if (ready === undefined) ready = !!(await sql`select to_regclass('ip_city') t`)[0].t
    if (!ready) return ''
    const [r] = await sql`select city from ip_city where a <= ${ip}::inet and family(a) = family(${ip}::inet) order by a desc limit 1`
    return (r?.city as string) || ''
  } catch { return '' }
}
