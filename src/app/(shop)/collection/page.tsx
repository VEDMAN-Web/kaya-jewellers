import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Ask, Invite, Page } from '@/components/shop/frame'
import { Wd } from '@/components/ui'
import { Collection } from './view'
import { Nav, Bar } from '@/components/shop/frame'
import { mini, products, settings } from '@/lib/data'

export const dynamic = 'force-dynamic'
type Q = { searchParams: Promise<Record<string, string | string[] | undefined>> }
const ONE: Record<string, string> = { Necklaces: 'Imitation Necklace Sets', Earrings: 'Imitation Earrings and Jhumka', Bangles: 'Imitation Bangles and Kada', Bracelets: 'Imitation Bracelets' }
export async function generateMetadata({ searchParams }: Q): Promise<Metadata> {
  const { seo, collections } = await settings(), { cat, typ, ...more } = await searchParams, alone = !Object.keys(more).length
  if (typeof cat === 'string' && collections[cat] && !typ && alone) return { title: `${ONE[cat] || cat} Online | Kaya Jewellery`, description: collections[cat].p.slice(0, 158), alternates: { canonical: '/collection?cat=' + encodeURIComponent(cat) } }
  if (typeof typ === 'string' && !cat && alone) return { title: `${typ} Designs Online | Kaya Jewellery`, description: `Shop imitation ${typ.toLowerCase()} designs made in Rajkot. Cash on delivery available.`, alternates: { canonical: '/collection?typ=' + encodeURIComponent(typ) } }
  return { title: seo.collection.t, description: seo.collection.d, alternates: { canonical: '/collection' } }
}
export default async function P() {
  const [s, all] = await Promise.all([settings(), products()]), on = (k: keyof typeof s.filters) => s.filters[k].filter((o) => o.on).map((o) => o.t)
  const groups: [string, string, string[]][] = [['cat', 'Category', on('cat')], ['typ', 'Style', on('typ')], ['occ', 'Made for', on('occ')], ['price', 'Price', []], ['tone', 'Colour tone', on('tone')], ['stone', 'Stones and beads', on('stone')]]
  return <Page name="Collection"><Suspense><Collection all={all.map(mini)} groups={groups} heads={s.collections} bar={<><Bar /></>} nav={<Nav now="/collection" />} ask={<Ask cls="lk" text="Hello Kaya Jewellery, please suggest a design for my outfit." />}>
    <section className="sec"><div className="w tw"><div><Wd t="What to wear, and when" /><p className="j rv">Chokers and long sets belong to the wedding season, when the outfit is heavy and the necklace has to hold its own. Jhumka and bright stone sets come alive around Navratri and Diwali. A mangalsutra, a simple bangle or small hoops go with everything else, from the office to a Sunday lunch.</p></div><div><Wd t="Two pieces can look the same" /><p className="j rv">In a photo, two necklaces can look the same and still be made in different ways. That changes the weight, the price and how long the colour lasts. We make every piece ourselves, so if you want to know the base metal and plating of a design, ask and you will get a straight answer.</p></div></div></section>
    <Invite h="Cannot find the one you want?" p="Send us a picture on WhatsApp, or describe the piece in a few words. We will tell you if we have something close, or if it can be made." photo="01b" />
  </Collection></Suspense></Page>
}
