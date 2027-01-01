import { settings } from '@/lib/data'
import { guard } from '@/lib/guard'
import { Pages } from './view'

export default async function Page() {
  await guard('pages')
  const s = await settings()
  return <Pages pages={s.pages} faq={s.faq} policies={s.policies} />
}
