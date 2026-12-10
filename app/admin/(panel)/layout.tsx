import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth'
import { logout } from '../actions'
import { AdminTabs } from './AdminTabs'

export const metadata: Metadata = { title: 'Admin', robots: { index: false } }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  return (
    <section className="w band">
      <div className="sh"><h1>Panel admin</h1><form action={logout}><button className="btn g sm" type="submit">Keluar</button></form></div>
      <AdminTabs />
      {children}
    </section>
  )
}
