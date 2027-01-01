import 'server-only'
import { redirect } from 'next/navigation'
import { may, staff } from './who'

/** Every admin page calls this first. */
export async function guard(part: string) {
  const me = await staff()
  if (!me) redirect('/admin/login')
  if (!may(me, part)) redirect('/admin')
  return me
}
