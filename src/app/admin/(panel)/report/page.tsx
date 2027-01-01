import { guard } from '@/lib/guard'
import { sql } from '@/lib/db'
import { designs, span } from '@/lib/stats'
import { Report } from './view'

export default async function Page({ searchParams }: { searchParams: Promise<{ d?: string }> }) {
  await guard('report')
  const d = span((await searchParams).d), [rows, miss] = await Promise.all([designs(d), sql<{ t: string; n: number }[]>`select name t, sum(n)::int n from taps where kind = 'miss' and day >= current_date - ${Number(d) - 1}::int group by 1 order by 2 desc limit 8`])
  return <Report d={d} rows={[...rows]} miss={[...miss]} />
}
