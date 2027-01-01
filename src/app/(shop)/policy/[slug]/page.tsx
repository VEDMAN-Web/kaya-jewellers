import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Page, Top } from '@/components/shop/frame'
import { settings } from '@/lib/data'

type P = { params: Promise<{ slug: string }> }
export const generateStaticParams = async () => []
export async function generateMetadata({ params }: P): Promise<Metadata> { const { slug } = await params, x = (await settings()).policies.find((p) => p.slug === slug); return x ? { title: `${x.t} | Kaya Jewellery`, description: x.s[0]?.p.slice(0, 158), alternates: { canonical: '/policy/' + slug } } : {} }
export default async function Policy({ params }: P) {
  const { slug } = await params, { policies, business: b } = await settings(), x = policies.find((p) => p.slug === slug)
  if (!x) notFound()
  return <Page v={3} name="Policy"><Top v={3} cls="slim" crumbs={[[x.t]]} /><main><section className="sec ivory first tight"><div className="w plg"><nav className="an2" aria-label="Policies">{policies.map((p) => <Link key={p.slug} href={'/policy/' + p.slug} aria-current={p.slug === slug ? 'page' : undefined}>{p.t}</Link>)}</nav><article><h1>{x.t}</h1>{x.s.map((s) => <div key={s.h}><h2>{s.h}</h2><p className="j">{s.p}</p></div>)}<p className="nt">Questions? Call {b.person} on {b.phone}.</p></article></div></section></main></Page>
}
