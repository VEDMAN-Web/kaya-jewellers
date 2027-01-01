import type { Metadata } from 'next'
import Link from 'next/link'
import { Hd, Pic, Tor, Wd } from '@/components/ui'
import { Faq } from '@/components/shop/bits'
import { Enquiry } from '@/components/shop/enquiry'
import { Ask, Call, Head2, Invite, P4, Page, Steps, Top } from '@/components/shop/frame'
import { settings } from '@/lib/data'
import content from '@/lib/content.json'

export async function generateMetadata(): Promise<Metadata> { const { seo } = await settings(); return { title: seo.wholesale.t, description: seo.wholesale.d, alternates: { canonical: '/wholesale' } } }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), CAL = content.cal as [string, string, string, number[]][]
const WHO = [['11a', 'Jewellery shops', 'Bridal sets and mangalsutra to show beside your main range.'], ['18a', 'Boutiques', 'Pastel and party sets that finish the outfits you sell.'], ['21a', 'Gift stores', 'Carded earrings and bracelets that are ready to hang.'], ['24a', 'Online sellers', 'Coded designs that are simple to list and reorder.']]
export default async function P() {
  const { pages: { wholesale: w }, faq, business } = await settings()
  return <Page v={4} name="Wholesale"><Top v={4} now="/wholesale" crumbs={[['Wholesale']]} h={w.h} p={w.p} photos={['20a', '23a', '12a']} acts={<><a className="btn gold" href="#trade"><span>Ask for wholesale rates</span></a><Link className="lk" href="/collection">See the designs first</Link></>} />
    <main><section className="sec ivory first"><div className="w"><Hd h="From enquiry to delivery" /><Steps num list={[['', 'Note the codes', 'Every design on the website has one.'], ['', 'Send the form', 'Codes, quantities and your city.'], ['', 'Agree the terms', 'Rate, plating, quantity, delivery and returns.'], ['', 'Receive your order', 'We make, check, pack and dispatch it.']]} /></div></section>
      <section className="sec white"><div className="w"><Hd h="Who buys from us" /><ul className="who">{WHO.map(([i, h, p], k) => <li className="rv" key={h} style={{ '--i': k }}><span className="ph"><Pic n={i} /></span><div><h3>{h}</h3><p>{p}</p></div></li>)}</ul></div></section>
      <section className="sec ivory"><div className="w"><Hd h="What to stock, and when" p="Gold months are when each kind of piece is asked for most." /><div className="cal rv"><div className="cr ch" aria-hidden="true"><span />{MON.map((m) => <b key={m}>{m}</b>)}</div>{CAL.map(([i, h, p, L]) => <div className="cr" key={h}><div className="cn"><Pic n={i} sizes="42px" /><div><h3>{h}</h3><p>{p}</p></div></div>{MON.map((m, k) => { const y = L.includes(k + 1); return <i key={m} className={y ? 'y' + (L.includes(k) ? '' : ' st') + (L.includes(k + 2) ? '' : ' en') : ''} /> })}</div>)}</div></div></section>
      <section className="ruby"><Tor c="up iv" /><div className="w rg"><div><Wd t="Know the terms before you pay" /><p className="j rv">Imitation jewellery is easy to sell and easy to describe wrongly. We name the base metal and the plating of every design, and we explain how long the colour should last in normal use. Our return, defect and warranty terms for shops are shared before you confirm the order.</p><div className="acts rv"><Ask /><Call /></div></div><P4 /></div><Tor c="rb" /></section>
      <section className="sec white first" id="trade"><div className="w trd"><div><Head2 h="Ask for wholesale rates" /><p className="j rv">Fill this once and we come back with the rate for each code, usually within one working day. If you would rather talk, call {business.person}.</p><div className="acts rv"><Call dk /></div></div><Enquiry kind="trade" /></div></section>
      <section className="sec ivory"><div className="w fq"><div className="fl"><Head2 h="Wholesale questions" /><p className="j rv">Short answers on rates, minimum order, samples and quality. For the rest, message {business.person} and you hear back from the maker.</p><div className="acts rv"><Ask /></div></div><Faq list={faq.wholesale} /></div></section>
      <Invite h="Want to see one first?" p="Order a single piece from the website at the shop price. Hold it, show it to a customer, then decide." l="14a" r="01a" /></main></Page>
}
