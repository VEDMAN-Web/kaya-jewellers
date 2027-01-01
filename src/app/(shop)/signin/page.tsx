import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { Ic, Pic } from '@/components/ui'
import { Page, Top } from '@/components/shop/frame'
import { customer } from '@/lib/who'
import { SignIn } from './view'

export const metadata: Metadata = { title: 'Sign In or Create an Account | Kaya Jewellery', robots: { index: false } }
export const dynamic = 'force-dynamic'
export default async function P({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next = '' } = await searchParams, to = /^\/(?![/\\])[\w/?=&%.-]*$/.test(next) ? next : '/account'
  if (await customer()) redirect(to)
  return <Page name="SignIn"><Top v={0} cls="slim" crumbs={[['My account']]} /><main><section className="sec tight"><div className="w sgn"><div className="sgl"><Pic n="20a" sizes="480px" /><h2>Everything in one place</h2><ul><li><Ic n="truck" /><span>Follow every order, step by step</span></li><li><Ic n="home" /><span>Save addresses and check out faster</span></li><li><Ic n="heart" /><span>Keep the designs you love</span></li></ul></div><SignIn to={to} /></div></section></main></Page>
}
