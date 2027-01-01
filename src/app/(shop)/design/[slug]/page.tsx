import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache } from 'react'
import { Hd, Ic, Orn, Pic, Tor, Wd } from '@/components/ui'
import { Cards } from '@/components/shop/card'
import { Faq, Seen } from '@/components/shop/bits'
import { Ask, Care, Invite, Page, q, Top, wa } from '@/components/shop/frame'
import { mini, products, settings } from '@/lib/data'
import { sql } from '@/lib/db'
import { day, inr, photo, word } from '@/lib/words'
import { Buy } from './buy'

export const generateStaticParams = async () => []
const load = cache(async (slug: string) => { const all = await products(), i = all.findIndex((p) => p.slug === slug); return { all, i, p: all[i] } })
type P = { params: Promise<{ slug: string }> }
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { p } = await load((await params).slug)
  if (!p) return {}
  const t = p.seo_title || `${p.name}, ${inr(p.price)} | Kaya Jewellery`, d = p.seo_desc || `Buy ${p.name} online: ${p.set_text.toLowerCase()}. ${p.look}. Made in Rajkot, cash on delivery available.`.slice(0, 160)
  return { title: t, description: d, alternates: { canonical: '/design/' + p.slug }, openGraph: { title: t, description: d, images: [photo(p.photos[0], 960)] } }
}
const ICON: [RegExp, string][] = [[/watch/i, 'watch'], [/earring|stud|jhumka|hoop/i, 'ear'], [/tikka/i, 'tikka'], [/ring/i, 'ring'], [/kada|bangle/i, 'kada'], [/bracelet/i, 'brace'], [/long|mala|mangalsutra|pendant|chain/i, 'long'], [/./, 'neck']]
const WORDS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'], FOR: Record<string, string> = { Bridal: 'Weddings and the bride herself', Party: 'Parties, garba and festivals', Everyday: 'Daily and office wear' }
type Review = { name: string; rating: number; text: string; at: Date }

export default async function Design({ params }: P) {
  const { all, i, p } = await load((await params).slug)
  if (!p) notFound()
  const [s, reviews] = await Promise.all([settings(), sql<Review[]>`select name, rating, text, at from reviews where code = ${p.code} and status = 'shown' order by at desc limit 12`])
  const avg = reviews.length ? reviews.reduce((t, r) => t + r.rating, 0) / reviews.length : 0, prev = all[(i - 1 + all.length) % all.length], next = all[(i + 1) % all.length]
  const same = all.filter((x) => x.occ === p.occ && x.code !== p.code && x.stock), rel = [...same.filter((x) => x.typ !== p.typ && x.cat !== p.cat), ...same.filter((x) => x.cat === p.cat && x.typ !== p.typ), ...same.filter((x) => x.typ === p.typ && x.cat === p.cat)].slice(0, 4)
  const spec: [string, string][] = ([['Style', p.typ], ['Category', p.cat], ['Colour tone', p.tone.join(', ')], ['Stones and beads', p.stone.join(', ')], ['Pieces', String(p.box.length)], ['Look', p.look], ['Made for', FOR[p.occ] || p.occ], ['Country of origin', 'India'], ['Design code', p.code]] as [string, string][]).filter((x) => x[1])
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name: p.name, sku: p.code, description: p.d, image: p.photos.map((x) => process.env.SITE_URL + photo(x, 960)), brand: { '@type': 'Brand', name: 'Kaya Jewellery' }, offers: { '@type': 'Offer', url: `${process.env.SITE_URL}/design/${p.slug}`, price: p.price, priceCurrency: 'INR', availability: 'https://schema.org/' + (p.stock ? 'InStock' : 'OutOfStock'), itemCondition: 'https://schema.org/NewCondition' }, ...(reviews.length ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg.toFixed(1), reviewCount: reviews.length } } : {}) }
  const crumb = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Home', '/'], ['Collection', '/collection'], [p.cat, q('cat', p.cat)], [p.name, '/design/' + p.slug]].map(([name, u], k) => ({ '@type': 'ListItem', position: k + 1, name, item: process.env.SITE_URL + u })) }
  return <Page v={p.velvet} name="Product">
    <Top v={p.velvet} now="/collection" cls="slim" crumbs={[['Collection', '/collection'], [p.cat, q('cat', p.cat)], [p.typ, q('typ', p.typ)], [p.code]]} right={all.length > 1 && <div className="pnv"><Link href={'/design/' + prev.slug}><Ic n="left" /><span>Previous</span></Link><Link href={'/design/' + next.slug}><span>Next design</span><Ic n="right" /></Link></div>} />
    <main data-code={p.code}><Buy p={{ ...mini(p), photos: p.photos }} ship={s.shop} ask={wa(s.business.whatsapp, `Hello Kaya Jewellery, I have a question about ${p.code} ${p.name}.`)} stars={avg} count={reviews.length} />
      {p.box.length > 0 && <section className="sec white tight2"><div className="w"><div className="hd"><h2>{p.box.length > 1 ? (WORDS[p.box.length] || p.box.length) + ' pieces in the set' : 'What you get'}</h2><Orn /><p className="sub rv">{p.set_text}</p></div><ul className="bxs rv">{p.box.map((b) => <li key={b}><i className={'pz ' + ICON.find(([r]) => r.test(b))![1]} aria-hidden="true" /><b>{b}</b></li>)}</ul></div></section>}
      <section className="sec ivory"><div className="w dl2"><div className="ph rv"><Pic n={p.photos[1] || p.photos[0]} alt={'Close view of ' + p.name} sizes="320px" /></div><div><Wd t="Every detail, in one place" /><Orn /><dl className="spec rv">{spec.map(([a, b]) => <div key={a}><dt>{a}</dt><dd>{b}</dd></div>)}</dl></div></div></section>
      <section className="sec vel"><i className="bg" aria-hidden="true" /><Tor c="up iv" /><div className="w ws"><div className="rv"><Wd t="How to wear it" /><p className="j">{p.wear || 'Keep the rest of the look simple, and let this piece be the first thing people notice.'}</p></div><span className="fph rv"><Pic n={p.photos[0]} sizes="164px" /></span><div className="rv"><Wd t="How it reaches you" /><p className="j">Each piece is packed in its own box so that nothing rubs on the way. We pack within {word(s.shop.pack, 'working day', 'working days')}, and most cities get it {s.shop.min} to {s.shop.max} days after that.</p></div></div><Tor /></section>
      <section className="sec white first"><div className="w"><Hd h="How to keep it looking new" p="Four small habits that make the colour last longer." /><Care /></div></section>
      <section className="sec ivory"><div className="w fq"><div className="fl"><Wd t="Before you order this design" /><Orn /><p className="j rv">Short answers to what people ask before they buy. For anything else, message us and the maker replies.</p><div className="acts rv"><Ask t="Ask about this design" text={`Hello Kaya Jewellery, I have a question about ${p.code} ${p.name}.`} /></div></div><Faq list={s.faq.product} /></div></section>
      <section className="sec ivory rvs" id="reviews"><div className="w">{reviews.length ? <><Hd h="Reviews" p={`${avg.toFixed(1)} out of 5, from ${word(reviews.length, 'buyer', 'buyers')}`} /><ul className="rvl">{reviews.map((r, k) => <li key={k} className="rv" style={{ '--i': k % 3 }}><div className="stars" role="img" aria-label={r.rating + ' out of 5'}>{[1, 2, 3, 4, 5].map((n) => <span key={n} className={n <= r.rating ? 'on' : ''}><Ic n="star" /></span>)}</div>{r.text && <p>{r.text}</p>}<b>{r.name}</b><em>{day(r.at, true)}</em></li>)}</ul></> : <div className="rvw"><div><h2>Reviews</h2><div className="stars" aria-hidden="true">{[1, 2, 3, 4, 5].map((n) => <Ic key={n} n="star" />)}</div></div><div><p><b>No reviews yet</b></p><p className="nt">Only people who bought this design can write one, so every review here will be from a real order.</p></div></div>}</div></section>
      {rel.length > 0 && <section className="sec white"><div className="w"><Hd h="Goes well with this" p="Pieces for the same occasion, so the whole look comes together." /><Cards list={rel.map(mini)} /></div></section>}
      <Seen now={p.code} skip={rel.map((x) => x.code)} />
      <Invite h="Buying it as a gift?" p="Write a note at checkout and we put it in the box with the piece. No bill goes inside a gift." l="17a" r="09a" /></main>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify([ld, crumb]).replace(/</g, '\\u003c') }} />
  </Page>
}
