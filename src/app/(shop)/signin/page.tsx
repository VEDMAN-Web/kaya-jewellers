import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Frame, Ic, Pic } from '@/components/ui'
import { Page, Top } from '@/components/shop/frame'
import { customer } from '@/lib/who'
import { SignIn } from './view'

export const metadata: Metadata = { title: 'Sign In or Create an Account | Kaya Jewellery', robots: { index: false } }
export const dynamic = 'force-dynamic'
export default async function P({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = '' } = await searchParams, to = /^\/(?![/\\])[\w/?=&%.-]*$/.test(next) ? next : '/account'
  if (await customer()) redirect(to)
  return <Page v={4} name="SignIn"><Top v={4} cls="slim" crumbs={[['My account']]} /><main><section className="sec ivory first tight"><div className="w sgn"><div className="sgl"><i className="bg" aria-hidden="true" /><Frame /><div className="trio">{['20a', '13a', '22a'].map((x) => <span key={x} className="fph"><Pic n={x} sizes="132px" /></span>)}</div><h2>Everything in one place</h2><ul><li><Ic n="truck" /><span>Follow every order, step by step</span></li><li><Ic n="home" /><span>Save addresses and check out faster</span></li><li><Ic n="heart" /><span>Keep the designs you love</span></li></ul></div><SignIn to={to} /></div></section></main></Page>
}
