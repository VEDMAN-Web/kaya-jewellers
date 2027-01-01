import Link from 'next/link'
import { None } from '@/components/ui'
import { Page, Top } from '@/components/shop/frame'

export default function NotFound() {
  return <Page v={4} name="Lost"><Top v={4} cls="slim" crumbs={[['Page not found']]} /><main><section className="sec ivory first tight"><div className="w"><None h="This page is not here" p="The design may have been taken down, or the link is old."><Link className="btn wine" href="/collection"><span>Shop all designs</span></Link></None></div></section></main></Page>
}
