import type { Metadata } from 'next'
import Link from 'next/link'
import { Hd, Orn, Pic, Tor, Wd } from '@/components/ui'
import { Invite, METALS, P4, Page, STEPS, Steps, Top } from '@/components/shop/frame'
import { settings } from '@/lib/data'
import content from '@/lib/content.json'

export async function generateMetadata(): Promise<Metadata> { const { seo } = await settings(); return { title: seo.about.t, description: seo.about.d, alternates: { canonical: '/about' } } }
export default async function P() {
  const { pages: { about: a } } = await settings()
  return <Page v={3} name="About"><Top v={3} now="/about" crumbs={[['About']]} h={a.h} p={a.p} photos={['11a', '20a', '01a']} acts={<><Link className="btn gold" href="/collection"><span>Shop all designs</span></Link><Link className="lk" href="/contact">Visit us</Link></>} />
    <main><section className="sec ivory first"><div className="w st"><div className="duo rv"><span className="ph"><Pic n="f10" alt="Paisley pendant mangalsutra worn with a green saree" sizes="234px" /></span><span className="ph"><Pic n="f22" alt="Peacock jhumka earrings on cream linen" sizes="164px" /></span></div><div><Wd t="The look of gold, for every day" /><Orn /><p className="j rv">Imitation jewellery is fashion jewellery that looks like gold or silver. The base is a common metal, the colour comes from plating, and the sparkle comes from stones and beads. It is light, it costs far less than gold, and you can own many designs in place of one.</p><h3 className="rv">We say imitation out loud</h3><p className="j rv">Some sellers leave buyers to guess. We tell you. Nothing here is gold or silver, and we give you a fair idea of how the colour behaves over time. If you want to know what is under the plating, ask us.</p></div></div></section>
      <section className="sec white"><div className="w"><Hd h="From molten metal to finished piece" p="Six steps, all in our own unit on Gondal Road, Rajkot." /><Steps list={STEPS} /></div></section>
      <section className="sec ivory"><div className="w"><Hd h="Four metals, four jobs" p="What sits under the gold depends on what the piece has to do." /><ul className="m4">{METALS.map(([c, n, t], i) => <li className="rv" key={n} style={{ '--i': i }}><i className={c} aria-hidden="true" /><h3>{n}</h3><p>{t}</p></li>)}</ul></div></section>
      <section className="ruby"><Tor c="up iv" /><div className="w rg"><div><Wd t="What we promise you" /><p className="j rv">{content.range}</p><div className="acts rv"><Link className="btn line" href="/collection"><span>See the collection</span></Link></div></div><P4 /></div><Tor c="rb" /></section>
      <Invite h="Come and see the work" p="Visit us in Balaji Industrial Area on Gondal Road, Rajkot. Call before you come and tell us which designs you like, and we will keep them ready where we can." l="13a" r="08a" acts={<Link className="btn gold" href="/contact"><span>Plan a visit</span></Link>} /></main></Page>
}
