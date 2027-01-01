// Small helpers used by both the server and the browser.
import meta from './photos.json'

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN')
export const word = (n: number, one: string, many: string) => n + ' ' + (n === 1 ? one : many)
export const STAGES = ['Placed', 'Packed', 'Shipped', 'Out for delivery', 'Delivered']
export const PRICES: [string, number, number][] = [['Under ₹500', 0, 499], ['₹500 to ₹999', 500, 999], ['₹1,000 to ₹1,999', 1000, 1999], ['₹2,000 and above', 2000, Infinity]]
export const bucket = (p: number) => PRICES.find(([, a, b]) => p >= a && p <= b)![0]
export const off = (p: { price: number; mrp: number | null }) => (p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) + '% off' : '')
export const day = (d: string | Date, year = false) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: year ? 'short' : 'long', ...(year ? { year: 'numeric' } : {}), timeZone: 'Asia/Kolkata' })
export const short = (d: string | Date) => new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })
export const clock = (d: string | Date) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).replace(/ (am|pm)/, (m) => m.toUpperCase())
export const full = (a: { house: string; area: string; city: string; state: string; pin: string }) => [a.house, a.area, a.city, a.state + ' ' + a.pin].join(', ')
export const digits = (t: string) => t.replace(/\D/g, '')
/** Last ten digits, so +91 98765 43210 and 9876543210 are the same number. */
export const ten = (t: string) => digits(t).slice(-10)

const ASK: Record<string, string> = { email: 'Type your email', phone: 'Type a 10 digit mobile number', pin: 'Type 6 digits', pass: 'At least 8 letters or numbers', code: 'Type the 6 digits', name: 'Type the name' }
/** Checks the named boxes and returns a message for each one that is wrong. The same check runs in the browser and on the server. */
export function need(o: Record<string, string | undefined>, keys: string[]) {
  const bad: Record<string, string> = {}
  for (const k of keys) {
    const v = (o[k] || '').trim(), n = digits(v)
    const wrong = k === 'email' ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) : k === 'phone' ? !/^[6-9]\d{9}$/.test(ten(v)) || n.length > 13 : k === 'pin' ? !/^[1-9]\d{5}$/.test(v) : k === 'pass' ? v.length < 8 : k === 'code' ? n.length !== 6 : !v || v.length > 200
    if (wrong) bad[k] = ASK[k] || 'Please fill this'
  }
  return bad
}

const ST: [number, number, string][] = [[11, 11, 'Delhi'], [12, 13, 'Haryana'], [14, 15, 'Punjab'], [16, 16, 'Chandigarh'], [17, 17, 'Himachal Pradesh'], [18, 19, 'Jammu and Kashmir'], [20, 28, 'Uttar Pradesh'], [30, 34, 'Rajasthan'], [36, 39, 'Gujarat'], [40, 44, 'Maharashtra'], [45, 48, 'Madhya Pradesh'], [49, 49, 'Chhattisgarh'], [50, 50, 'Telangana'], [51, 53, 'Andhra Pradesh'], [56, 59, 'Karnataka'], [60, 64, 'Tamil Nadu'], [67, 69, 'Kerala'], [70, 74, 'West Bengal'], [75, 77, 'Odisha'], [78, 78, 'Assam'], [79, 79, ''], [80, 85, 'Bihar']]
const CITY: Record<string, string> = { 110: 'New Delhi', 122: 'Gurugram', 141: 'Ludhiana', 160: 'Chandigarh', 201: 'Noida', 208: 'Kanpur', 221: 'Varanasi', 226: 'Lucknow', 302: 'Jaipur', 313: 'Udaipur', 342: 'Jodhpur', 360: 'Rajkot', 361: 'Jamnagar', 364: 'Bhavnagar', 380: 'Ahmedabad', 390: 'Vadodara', 395: 'Surat', 400: 'Mumbai', 411: 'Pune', 422: 'Nashik', 440: 'Nagpur', 452: 'Indore', 462: 'Bhopal', 492: 'Raipur', 500: 'Hyderabad', 530: 'Visakhapatnam', 560: 'Bengaluru', 570: 'Mysuru', 600: 'Chennai', 641: 'Coimbatore', 682: 'Kochi', 695: 'Thiruvananthapuram', 700: 'Kolkata', 751: 'Bhubaneswar', 781: 'Guwahati', 800: 'Patna' }
export const stateOf = (pin: string) => { const n = +pin.slice(0, 2); return ST.find(([a, b]) => n >= a && n <= b)?.[2] || '' }
export const cityOf = (pin: string) => CITY[pin.slice(0, 3)] || ''
/** The latest day a parcel packed from today should arrive. */
export const etaFrom = (s: { pack: number; max: number }, from = new Date()) => new Date(from.getTime() + (s.pack + s.max) * 864e5)

const M = meta as unknown as Record<string, [number, number]>
/** Width and height of a photo. Uploaded photos carry theirs in the name: u-abc-800x800 */
export function size(ref: string): [number, number] {
  const m = /-(\d+)x(\d+)$/.exec(ref)
  return m ? [+m[1], +m[2]] : M[ref] || [760, 760]
}
export function photo(ref: string, w = 640) {
  const [ow] = size(ref), k = w > 640 && ow > 640 ? 960 : w > 320 && ow > 320 ? 640 : 320
  return (ref.startsWith('u-') ? '/media/' : '/img/') + ref + '-' + k + '.webp'
}
export function photoSet(ref: string) {
  const [ow] = size(ref)
  return [320, 640, 960].filter((w) => w === 320 || (w === 640 && ow > 320) || (w === 960 && ow > 640)).map((w) => photo(ref, w) + ' ' + Math.min(w, ow) + 'w').join(', ')
}

/** What Google shows for a design when nobody typed their own words. */
export function seoOf(p: { name: string; price: number; set_text: string; look: string; seo_title: string; seo_desc: string }) {
  const long = `${p.name}, ${inr(p.price)} | Kaya Jewellery`, d = [`Buy ${p.name} online${p.set_text ? ': ' + p.set_text.toLowerCase() : ''}.`, p.look && p.look + '.', 'Made in Rajkot, cash on delivery available.'].filter(Boolean)
  while (d.join(' ').length > 160 && d.length > 2) d.splice(1, 1)
  return { t: p.seo_title || (long.length > 60 ? `${p.name} | Kaya Jewellery` : long), d: p.seo_desc || d.join(' ') }
}
