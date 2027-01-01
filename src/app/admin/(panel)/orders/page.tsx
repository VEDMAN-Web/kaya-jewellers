import { guard } from '@/lib/guard'
import { orders } from '@/lib/stats'
import { Orders } from './view'

export default async function Page() {
  await guard('orders')
  const rows = await orders(2000)
  return <Orders rows={rows.map((o) => ({ no: o.no, name: o.name, phone: o.phone, city: o.addr.city, total: o.total, pay: o.pay, paid: o.paid, stage: o.stage, at: new Date(o.at).toISOString(), eta: new Date(o.eta).toISOString(), pcs: o.pcs, pics: o.pics, memo: !!o.memo }))} />
}
