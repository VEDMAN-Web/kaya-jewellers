import { paid, payKeys, signed } from '@/lib/orders'

/** Razorpay calls this when a payment is done, even if the buyer has closed the page. */
export async function POST(r: Request) {
  const body = await r.text(), k = await payKeys()
  if (!k?.hook || !signed(k.hook, body, r.headers.get('x-razorpay-signature') || '')) return new Response('Bad signature', { status: 400 })
  const e = JSON.parse(body), p = e?.payload?.payment?.entity
  if ((e.event === 'payment.captured' || e.event === 'order.paid') && p?.order_id) await paid(p.order_id, p.id)
  return Response.json({ ok: true })
}
