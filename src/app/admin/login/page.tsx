import { redirect } from 'next/navigation'
import { staff } from '@/lib/who'
import { Login } from './form'

export default async function Page() {
  if (await staff()) redirect('/admin')
  return <Login />
}
