import type { Metadata } from 'next'
import Link from 'next/link'
import { Frame, Hd, Ic, Orn, Pic, Tor, Wd } from '@/components/ui'
import { BridalBox, Faq, Hero, Tabs } from '@/components/shop/bits'
import { Ask, Bar, Invite, METALS, Nav, P4, Page, q, STEPS, Steps } from '@/components/shop/frame'
import { mini, pick, products, settings } from '@/lib/data'
import content from '@/lib/content.json'
import type { Section } from '@/lib/types'

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await settings()
  return { title: seo.home.t, description: seo.home.d, alternates: { canonical: '/' }, openGraph: { title: seo.home.t, description: seo.home.d, images: ['/img/box13-960.webp'], type: 'website' } }
}
const STYLES: [string, string, string][] = [['Necklace sets', q('typ', 'Necklace set'), '16a'], ['Chokers', q('typ', 'Choker or collar'), '14a'], ['Hasli', q('typ', 'Hasli'), '09a'], ['Long sets', q('typ', 'Long set or mala'), '01a'], ['Mangalsutra', q('typ', 'Mangalsutra'), '10a'], ['Earrings', q('cat', 'Earrings'), '22a'], ['Bangles and kada', q('typ', 'Bangle or kada'), '05a'], ['Bracelets', q('typ', 'Bracelet'), '02a']]
const PARCEL: [string, string, string][] = [['Placed', 'Day 1', 'ok'], ['Packed', 'Day 2', 'ok'], ['Shipped', 'Day 3', 'ok now'], ['Out for delivery', '', ''], ['Delivered', 'Day 4 to 8', '']]

export default async function Home() {
  const [s, all] = await Promise.all([settings(), products()]), { home } = s, get = (c: string) => all.find((p) => p.code === c)
  const slides = home.slides.flatMap((x) => { const p = get(x.code); return p ? [{ code: p.code, slug: p.slug, name: p.name, price: p.price, photo: x.photo || p.photos[0], velvet: x.velvet }] : [] })
  const sets = s.filters.occ.filter((o) => o.on && home.sets[o.t]).map((o) => o.t).map((t) => [t, home.sets[t]] as const).map(([t, codes]) => ({ t, list: pick(all, codes).slice(0, 8).map(mini) })).filter((x) => x.list.length), bridal = get('KJ-N03')
  const draw: Record<string, (x: Section) => React.ReactNode> = {
    hero: (x) => slides.length > 0 && <Hero key="hero" slides={slides} secs={home.secs} head={x.h} text={x.p} bar={<><Frame /><header className="w bar"><Nav now="/" /></header><Tor /></>} />,
    style: (x) => <section className="sec ivory first cats" key="style"><div className="w"><h2 className="vh">{x.h}</h2><ul className="c8">{STYLES.map(([t, h, n], i) => <li className="rv" key={t} style={{ '--i': i }}><Link href={h}><span className="ph"><Pic n={n} sizes="92px" eager /></span><b>{t}</b></Link></li>)}</ul></div></section>,
    designs: (x) => <section className="sec white" id="designs" key="designs"><div className="w"><Hd h={x.h} p={x.p} /><Tabs sets={sets} /></div></section>,
    box: (x) => bridal && <BridalBox key="box" p={mini(bridal)} parts={content.parts as never} h={x.h} text={x.p} />,
    wed: (x) => <section className="sec ivory" id="wed" key="wed"><div className="w"><Hd h={x.h} p={x.p} /><ul className="f5">{home.wed.map((w, i) => <li className="rv" key={w.t} style={{ '--i': i }}><Link href={get(w.code) ? '/design/' + get(w.code)!.slug : '/collection'}><span className="ph"><Pic n={w.photo} alt={w.p} sizes="(max-width: 920px) 44vw, 210px" /></span><h3>{w.t}</h3><p>{w.p}</p></Link></li>)}</ul></div></section>,
    worn: (x) => <section className="sec vel" key="worn"><i className="bg" aria-hidden="true" /><Tor c="up iv" /><div className="w"><Hd h={x.h} p={x.p} /><ul className="wn">{home.worn.map((w, i) => { const p = get(w.code); return p && <li className="rv" key={w.code} style={{ '--i': i }}><Link href={'/design/' + p.slug}><span className="ph"><Pic n={w.photo} alt={p.name + ' worn'} sizes="(max-width: 920px) 44vw, 164px" /></span><b>{p.name}</b></Link></li> })}</ul></div><Tor /></section>,
    make: (x) => <section className="sec white first" key="make"><div className="w"><Hd h={x.h} p={x.p} /><Steps list={STEPS} /><ul className="mets rv">{METALS.map(([c, n, t]) => <li key={n}><i className={c} aria-hidden="true" /><div><h3>{n}</h3><p>{t}</p></div></li>)}</ul></div></section>,
    order: (x) => <section className="sec ivory" key="order"><div className="w od"><div><Wd t={x.h} /><Orn /><ol className="stp">{[['Order in two minutes', 'Pay by UPI, card or net banking, or choose cash on delivery.'], ['We check and pack it', 'Every lock, joint and stone is checked by hand first.'], ['Follow it home', 'You get a tracking number and can see every step here.']].map(([h, p], i) => <li className="rv" key={h} style={{ '--i': i }}><span>{i + 1}</span><div><h3>{h}</h3><p>{p}</p></div></li>)}</ol><div className="acts rv"><Link className="btn gold" href="/collection"><span>Start shopping</span></Link><Link className="lk" href="/track">Track your order</Link></div></div>
      <div className="letter pcl rv"><div className="lh"><Ic n="truck" /><div><b>Your parcel</b><span>How a usual order moves</span></div></div><ol>{PARCEL.map(([t, d, c]) => <li key={t} className={c}><i /><b>{t}</b><span>{d}</span></li>)}</ol></div></div></section>,
    about: (x) => <section className="ruby" id="about" key="about"><Tor c="up iv" /><div className="w rg"><div><Wd t={x.h} /><p className="j rv">{x.p}</p><p className="j rv">{content.range}</p><div className="acts rv"><Link className="btn line" href="/about"><span>See how we work</span></Link></div></div><P4 /></div><Tor c="rb" /></section>,
    faq: (x) => <section className="sec white" key="faq"><div className="w fq"><div className="fl"><Wd t={x.h} /><Orn /><p className="j rv">{x.p}</p><div className="acts rv"><Ask /></div></div><Faq list={s.faq.home} /></div></section>,
    invite: (x) => <Invite key="invite" h={x.h} p={x.p} l="22a" r="16a" />,
  }
  const on = home.sections.filter((x) => x.on && draw[x.k]), ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: s.faq.home.map(([a, b]) => ({ '@type': 'Question', name: a, acceptedAnswer: { '@type': 'Answer', text: b } })) }
  return <Page v={slides[0]?.velvet ?? 0} name="Main"><Bar />{on.filter((x) => x.k === 'hero').map((x) => draw.hero(x))}<main>{on.filter((x) => x.k !== 'hero').map((x) => draw[x.k](x))}</main><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} /></Page>
}
