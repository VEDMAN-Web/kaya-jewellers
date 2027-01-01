import Link from 'next/link'
import { None } from '@/components/ui'
import { Page, Top } from '@/components/shop/frame'

export default function NotFound() {
  return <Page name="Lost"><Top v={0} cls="slim" crumbs={[['Page not found']]} /><main><section className="sec tight"><div className="w"><None h="This page is not here" p="The design may have been taken down, or the link is old."><Link className="btn gold" href="/collection"><span>Shop all designs</span></Link></None></div></section></main></Page>
}
