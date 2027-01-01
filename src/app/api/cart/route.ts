import { clean, quote } from '@/lib/orders'

/** /api/cart?i=KJ-N03:1,KJ-E01:2&c=KAYA10 */
export async function GET(r: Request) {
  const q = new URL(r.url).searchParams
  const want = clean((q.get('i') || '').split(',').map((x) => { const [c, n] = x.split(':'); return { c, n: Number(n) } }))
  return Response.json(await quote(want, q.get('c') || ''), { headers: { 'cache-control': 'no-store' } })
}
