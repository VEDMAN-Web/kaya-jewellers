import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Frame, Hd, Ic, None, Tor } from '@/components/ui'
import { Bar, Care, Nav, Page, Top } from '@/components/shop/frame'
import { Awb, Lines, stageName, Sums, Track, when } from '@/components/shop/track'
import { settings } from '@/lib/data'
import { orderByNo } from '@/lib/orders'
import { customer } from '@/lib/who'
import { day, full } from '@/lib/words'
import { Again, Cancel, Problem, Review } from './parts'

export const metadata: Metadata = { title: 'Your Order | Kaya Jewellery', robots: { index: false }, referrer: 'no-referrer' }
export const dynamic = 'force-dynamic'
type P = { params: Promise<{ no: string }>; searchParams: Promise<{ k?: string; new?: string }> }
export default async function OrderPage({ params, searchParams }: P) {
  const { no } = await params, { k = '', new: fresh } = await searchParams, [o, me, { shop }] = await Promise.all([orderByNo(no), customer(), settings()])
  if (!o || !((me && o.customer_id === me.id) || k === o.key)) { if (!me) redirect('/signin?next=' + encodeURIComponent('/order/' + no)); return <Page v={4} name="Order"><Top v={4} cls="slim" crumbs={[['My account', '/account'], [no]]} /><main><section className="sec ivory first tight"><div className="w"><None h="We could not open this order" p="It belongs to another account. Use the link in your email, or the Track order page."><Link className="btn wine" href="/track"><span>Track an order</span></Link></None></div></section></main></Page> }
  const key = k === o.key ? k : '', left = o.stage === 4 ? shop.hours * 36e5 - (Date.now() - new Date(o.stamps[4]).getTime()) : 0
  const three = <div className="o3"><section className="cp"><div className="cph"><h2>{fresh ? 'Your pieces' : 'Pieces'}</h2></div><div className="cpb"><Lines o={o} /></div></section><section className="cp"><div className="cph"><h2>Bill</h2></div><div className="cpb sum1"><Sums o={o} /></div></section><section className="cp"><div className="cph"><h2>Going to</h2></div><div className="cpb adr"><b>{o.addr.name}</b><p>{full(o.addr)}</p><p>+91 {o.addr.phone}</p>{o.note && <p className="nt">Note: {o.note}</p>}</div></section></div>
  if (fresh && o.stage === 0) return <Page v={0} name="Placed"><Bar /><section className="band plc"><i className="bg" aria-hidden="true" /><Frame /><header className="w bar"><Nav /></header><div className="w plw"><span className="okc big"><Ic n="tick" /></span><h1>Thank you, {o.name.split(' ')[0]}</h1><p>Your order <b>{o.no}</b> is placed. Keep this number to track it.</p><div className="acts"><Link className="btn gold" href={`/order/${o.no}${key ? '?k=' + key : ''}`}><span>See your order</span></Link><Link className="lk" href="/collection">Keep shopping</Link></div></div><Tor /></section>
    <main><section className="sec ivory first"><div className="w odx"><div className="cp"><div className="cph"><h2>What happens now</h2><p>{when(o)}</p></div><div className="cpb"><Track o={o} /></div></div>{three}</div></section><section className="sec white"><div className="w"><Hd h="While you wait" p="How to keep it looking new once it reaches you." /><Care /></div></section></main></Page>
  return <Page v={4} name="Order"><Top v={4} cls="slim" crumbs={[['My account', '/account'], [o.no]]} /><main><section className="sec ivory first tight"><div className="w odx"><div className="qh"><div><h1>Order {o.no}</h1><p>Placed on {day(o.at, true)}</p></div><div className="acts"><a className="btn line dk" href={`/order/${o.no}/bill${key ? '?k=' + key : ''}`} target="_blank"><Ic n="doc" /><span>Open bill</span></a><Again items={o.items} /></div></div>
    <div className="cp"><div className="cph"><h2>{stageName(o)}</h2><p>{when(o)}</p></div><div className="cpb"><Track o={o} /><Awb o={o} /></div></div>{three}
    {o.stage === 4 && <div className="o2"><Review no={o.no} k={key} items={o.items} />{left > 0 && <Problem no={o.no} k={key} hours={shop.hours} />}</div>}
    {o.stage === 0 && o.pay === 'cod' && <Cancel no={o.no} k={key} />}</div></section></main></Page>
}
