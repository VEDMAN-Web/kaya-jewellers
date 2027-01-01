import { customer } from '@/lib/who'

export async function GET() {
  const c = await customer()
  return Response.json(c ? { name: c.name, email: c.email, phone: c.phone, saved: c.saved } : null, { headers: { 'cache-control': 'no-store' } })
}
