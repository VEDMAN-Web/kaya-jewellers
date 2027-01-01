import type { Metadata } from 'next'
import { Page, Top } from '@/components/shop/frame'
import { Find } from './view'

export const metadata: Metadata = { title: 'Track Your Order | Kaya Jewellery', description: 'See where your Kaya Jewellery parcel is with your order number and mobile number.', alternates: { canonical: '/track' } }
export default function P() {
  return <Page v={2} name="Track"><Top v={2} cls="low" crumbs={[['Track order']]} h="Where is my order?" p="Type the order number from your email and the mobile number you gave at checkout." photos={['17a', '16a', '09a']} /><main><Find /></main></Page>
}
