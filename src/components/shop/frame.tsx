import Link from 'next/link'
import type { ReactNode } from 'react'
import { Frame, Ic, Logo, Pic, Tor, Wd, Orn } from '../ui'
import { Burger, HeadBtns } from './shell'
import { products, settings } from '@/lib/data'
import { photo } from '@/lib/words'
import content from '@/lib/content.json'
import type { Product } from '@/lib/types'

export const q = (k: string, v: string) => `/collection?${k}=${encodeURIComponent(v)}`
/** Categories that have at least one design, with a photo from the best one. */
export const catsOf = (all: Product[], names: string[]) => names.map((t) => ({ t, n: all.filter((p) => p.cat === t).length, photo: all.find((p) => p.cat === t)?.photos[0] || '', href: q('cat', t) })).filter((c) => c.n)
const A = ({ href, now, t }: { href: string; now?: string; t: string }) => <Link href={href} aria-current={now === href ? 'page' : undefined}>{t}</Link>

export async function Nav({ now }: { now?: string }) {
  const [all, s] = await Promise.all([products(), settings()]), on = (k: 'cat' | 'typ' | 'occ') => s.filters[k].filter((o) => o.on).map((o) => o.t)
  const cats = catsOf(all, on('cat'))
  return <>
    <div className="lf"><Burger /><nav className="nl" aria-label="Main"><div className="shop"><Link href="/collection" aria-current={now === '/collection' ? 'page' : undefined}>Shop<Ic n="down" /></Link>
      <div className="mega"><div className="mc">{cats.slice(0, 4).map((c) => <Link key={c.t} href={c.href}><span className="ph"><Pic n={c.photo} sizes="112px" /></span><b>{c.t}</b><em>{c.n} {c.n === 1 ? 'design' : 'designs'}</em></Link>)}</div>
        <div className="ms"><h3>Shop by style</h3><div>{on('typ').filter((t) => all.some((p) => p.typ === t)).slice(0, 12).map((t) => <Link key={t} href={q('typ', t)}>{t}</Link>)}</div></div>
        <div className="ms one"><h3>Made for</h3><div>{on('occ').map((t) => <Link key={t} href={q('occ', t)}>{t}</Link>)}<Link className="lk" href="/collection">All {all.length} designs</Link></div></div></div></div>
      <A href="/wholesale" now={now} t="Wholesale" /><A href="/about" now={now} t="About" /><A href="/contact" now={now} t="Contact" /></nav></div>
    <Link className="logo" href="/"><Logo /></Link>
    <HeadBtns />
  </>
}
export async function Bar() {
  const { top } = await settings(), lines = top.lines.filter(Boolean).slice(0, 3)
  return <div className={'ann n' + lines.length}><div className="w"><p>{top.on && lines.map((t, i) => <span key={i} className={'a' + i}>{t}</span>)}</p><Link href="/track">Track your order</Link></div></div>
}
type TopProps = { v: number; now?: string; cls?: string; crumbs?: [string, string?][]; h?: string; p?: string; photos?: string[]; acts?: ReactNode; right?: ReactNode; children?: ReactNode }
/** The velvet band at the top of every inner page. */
export function Top({ v, now, cls = '', crumbs, h, p, photos, acts, right, children }: TopProps) {
  return <><Bar /><section className={'band ' + cls}><i className="bg" aria-hidden="true" /><Frame /><header className="w bar"><Nav now={now} /></header>
    {children || <div className="w bg2"><div className="bt">{crumbs && <nav className="crumb" aria-label="Breadcrumb"><Link href="/">Home</Link>{crumbs.map(([t, href]) => href ? <Link key={t} href={href}>{t}</Link> : <span key={t}>{t}</span>)}</nav>}{h && <Wd as="h1" t={h} />}{p && <p className="j">{p}</p>}{acts && <div className="acts">{acts}</div>}</div>{photos && <div className="trio">{photos.map((x, i) => <span key={i} className="fph"><Pic n={x} sizes="132px" eager /></span>)}</div>}{right}</div>}
    <Tor /></section></>
}
export const Page = ({ v, name, children }: { v: number; name: string; children: ReactNode }) => <div className={`T v${v} p${name}`}><div className="pgx">{children}</div><Foot /></div>

export const wa = (n: string, text: string) => `https://wa.me/${n}?text=${encodeURIComponent(text)}`
export async function Ask({ t = 'Ask on WhatsApp', text = 'Hello Kaya Jewellery, I have a question.', cls = 'btn gold' }: { t?: string; text?: string; cls?: string }) {
  const { business } = await settings()
  return <a className={cls} href={wa(business.whatsapp, text)} target="_blank" rel="noopener">{cls.includes('btn') && <Ic n="chat" />}{cls.includes('btn') ? <span>{t}</span> : t}</a>
}
export async function Call({ dk }: { dk?: boolean }) {
  const { business } = await settings()
  return <a className={'lk' + (dk ? ' dk' : '')} href={'tel:' + business.phone.replace(/\s/g, '')}>Call {business.phone}</a>
}
export async function Foot() {
  const [{ business: b, policies, filters }, all] = await Promise.all([settings(), products()])
  return <footer className="ft"><Tor c="up iv" /><div className="w fg"><div><Link href="/"><Logo w={128} /></Link><p className="j">Kaya Jewellery is a unit of Molten Metal, Rajkot. We make imitation jewellery in our own unit and send it straight to you.</p><p className="fpay"><span>UPI</span><span>Cards</span><span>Net banking</span><span>Cash on delivery</span></p></div>
    <div><h3>Collection</h3>{catsOf(all, filters.cat.filter((o) => o.on).map((o) => o.t)).map((c) => <Link key={c.t} href={c.href}>{c.t}</Link>)}<Link href="/collection">All designs</Link></div>
    <div><h3>Help</h3><Link href="/track">Track order</Link>{policies.map((p) => <Link key={p.slug} href={'/policy/' + p.slug}>{p.t}</Link>)}</div>
    <div><h3>Company</h3><Link href="/about">About Kaya</Link><Link href="/wholesale">Wholesale</Link><Link href="/contact">Contact</Link><Link href="/account">My account</Link></div>
    <div><h3>Visit or call</h3><a href={'tel:' + b.phone.replace(/\s/g, '')}>{b.person}, {b.phone}</a><a href={'mailto:' + b.email}>{b.email}</a><p>{b.address}</p></div></div>
    <div className="w fb"><span>© {new Date().getFullYear()} {b.name}. All rights reserved.</span><span>Prices include all taxes. No return or refund. <Link href="/policy/returns">T&amp;C apply</Link></span></div></footer>
}
export function Invite({ h, p, l, r, acts }: { h: string; p: string; l: string; r: string; acts?: ReactNode }) {
  return <section className="sec inv"><div className="w"><div className="card rv"><i className="bg" aria-hidden="true" /><Frame /><span className="fph l"><Pic n={l} sizes="126px" /></span><div className="ct"><span className="lt" aria-hidden="true"><Ic n="lotus" /></span><Wd t={h} /><p className="j">{p}</p><div className="acts">{acts || <Link className="btn gold" href="/collection"><span>Shop all designs</span></Link>}<Ask cls="lk" /></div></div><span className="fph r"><Pic n={r} sizes="126px" /></span></div></div></section>
}
type Row = [string, string, string]
export const Steps = ({ list, num }: { list: Row[]; num?: boolean }) => <ol className={'string n' + list.length}>{list.map(([i, h, p], k) => <li className="rv" key={h} style={{ '--i': k }}><span className="bead">{num ? k + 1 : <Ic n={i} />}</span><h3>{h}</h3><p>{p}</p></li>)}</ol>
export const STEPS = content.steps as Row[]
export const P4 = () => <ul className="p4">{(content.prom as Row[]).map(([i, h, p], k) => <li className="rv" key={h} style={{ '--i': k }}><Ic n={i} /><div><h3>{h}</h3><p>{p}</p></div></li>)}</ul>
export const Care = () => <ul className="care">{(content.care as Row[]).map(([i, h, p], k) => <li className="rv" key={h} style={{ '--i': k }}><span className="bead"><Ic n={i} /></span><h3>{h}</h3><p>{p}</p></li>)}</ul>
export const METALS = content.metals as Row[]
export const Head2 = ({ h }: { h: string }) => <><Wd t={h} /><Orn /></>
export const preload = (ref: string) => photo(ref, 640)
