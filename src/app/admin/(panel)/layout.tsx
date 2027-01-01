import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'
import { Shell } from '@/components/admin/shell'
import { PARTS, staff } from '@/lib/who'

export default async function Layout({ children }: { children: ReactNode }) {
  const me = await staff()
  if (!me) redirect('/admin/login')
  return <Shell me={{ name: me.name, role: me.role }} parts={me.role === 'Owner' ? ['*'] : PARTS[me.role]}>{children}</Shell>
}
