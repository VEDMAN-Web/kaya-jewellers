import type { Metadata } from 'next'
import Link from 'next/link'
import { Hd, Ic } from '@/components/ui'
import { Cards } from '@/components/shop/card'
import { Enquiry } from '@/components/shop/enquiry'
import { Ask, Head2, Page, Top } from '@/components/shop/frame'
import { mini, products, settings } from '@/lib/data'

export async function generateMetadata(): Promise<Metadata> { const { seo } = await settings(); return { title: seo.contact.t, description: seo.contact.d, alternates: { canonical: '/contact' } } }
export default async function P() {
  const [{ pages: { contact: c }, business: b }, all] = await Promise.all([settings(), products()])
  return <Page v={0} name="Contact"><Top v={0} now="/contact" crumbs={[['Contact']]} h={c.h} p={c.p} photos={['16a', '22a', '17a']} />
    <main><section className="sec white first"><div className="w cg"><div><Head2 h="Visit, call or write" /><ul className="cl rv"><li><Ic n="tel" /><div><h3>{b.person}</h3><a href={'tel:' + b.phone.replace(/\s/g, '')}>{b.phone}</a></div></li><li><Ic n="mail" /><div><h3>Email</h3><a href={'mailto:' + b.email}>{b.email}</a></div></li><li><Ic n="pin" /><div><h3>Our unit</h3><p>{b.address}</p></div></li></ul><div className="acts rv"><Ask /><a className="btn line dk" href={'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(b.address)} target="_blank" rel="noopener"><span>Open in Google Maps</span></a></div><div className="nx rv"><h3>Asking about an order?</h3><p>Keep the order number ready. You can also see where your parcel is on the <Link className="lk dk" href="/track">Track order</Link> page.</p></div></div><Enquiry kind="contact" /></div></section>
      <section className="sec ivory"><div className="w"><Hd h="Most loved right now" /><Cards list={all.slice(0, 4).map(mini)} /></div></section></main></Page>
}
