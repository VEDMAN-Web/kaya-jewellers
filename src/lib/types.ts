export type Product = {
  code: string; slug: string; name: string; cat: string; typ: string; occ: string; tone: string[]; stone: string[]; box: string[]
  set_text: string; look: string; d: string; wear: string; price: number; mrp: number | null; stock: number; photos: string[]
  velvet: number; rank: number; live: boolean; seo_title: string; seo_desc: string
}
export type Mini = Pick<Product, 'code' | 'slug' | 'name' | 'cat' | 'typ' | 'occ' | 'price' | 'mrp' | 'stock' | 'photos' | 'set_text' | 'look' | 'd' | 'rank'> & { tone: string[]; stone: string[]; n: number }
export type Line = { c: string; n: number; slug: string; name: string; photo: string; price: number; mrp: number | null; stock: number; set: string }
export type Money = { sub: number; disc: number; ship: number; total: number; left: number; free: number }
export type Quote = Money & { lines: Line[]; coupon: string; couponError: string }
export type Address = { id: number; name: string; phone: string; house: string; area: string; city: string; state: string; pin: string; main: boolean }
export type Item = { code: string; name: string; photo: string; price: number; qty: number; slug?: string | null; reviewed?: boolean }
export type Order = {
  id: number; no: string; key: string; customer_id: number | null; email: string; name: string; phone: string; addr: Omit<Address, 'id' | 'main'>
  sub: number; disc: number; coupon: string | null; ship: number; total: number; pay: 'online' | 'cod'; paid: 'due' | 'paid' | 'refunded'
  draft: boolean; stage: number; stamps: Record<string, string>; courier: string; awb: string; link: string; eta: string; note: string; memo: string; at: string; items: Item[]
}
export type QA = [string, string]
export type Section = { k: string; on: boolean; h: string; p: string }
export type Opt = { t: string; on: boolean }
export type Settings = {
  business: { name: string; person: string; phone: string; whatsapp: string; email: string; address: string; legal: string; gst: string }
  shop: { free: number; fee: number; pack: number; min: number; max: number; cod: boolean; codMax: number; hours: number }
  top: { on: boolean; lines: string[] }
  home: { sections: Section[]; slides: { code: string; photo: string; velvet: number }[]; secs: number; sets: Record<string, string[]>; wed: { t: string; p: string; photo: string; code: string }[]; worn: { photo: string; code: string }[] }
  pages: Record<'wholesale' | 'about' | 'contact', { h: string; p: string }>
  collections: Record<string, { velvet: number; p: string; photos: string[] }>
  filters: Record<'cat' | 'typ' | 'occ' | 'tone' | 'stone', Opt[]>
  faq: Record<'home' | 'product' | 'wholesale', QA[]>
  policies: { t: string; slug: string; s: { h: string; p: string }[] }[]
  seo: Record<string, { t: string; d: string }>
  alerts: { order: boolean; enquiry: boolean; problem: boolean; low: boolean; mail: string }
  messages: { reply: string; order: string }
}
