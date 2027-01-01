import { settings } from '@/lib/data'
import { sql } from '@/lib/db'
import { guard } from '@/lib/guard'
import { seoOf } from '@/lib/words'
import { Google } from './view'

const PAGES: [string, string, string][] = [['home', 'Home', ''], ['collection', 'Collection', '/collection'], ['wholesale', 'Wholesale', '/wholesale'], ['about', 'About', '/about'], ['contact', 'Contact', '/contact']]
export default async function Page() {
  await guard('google')
  const [s, rows] = await Promise.all([settings(), sql<{ code: string; name: string; slug: string; price: number; set_text: string; look: string; seo_title: string; seo_desc: string }[]>`select code, name, slug, price, set_text, look, seo_title, seo_desc from products where live order by rank`])
  return <Google site={(process.env.SITE_URL || '').replace(/^https?:\/\//, '')} rows={[...PAGES.map(([k, n, u]) => ({ k, n, u, code: '', t: s.seo[k].t, d: s.seo[k].d })), ...rows.map((p) => ({ k: p.code, n: p.name, u: '/design/' + p.slug, code: p.code, ...seoOf(p) }))]} />
}
