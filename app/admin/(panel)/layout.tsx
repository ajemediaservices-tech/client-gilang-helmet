import type { Metadata } from 'next'
import { requireAdmin } from '@/lib/auth'
import { logout } from '../actions'
import { AdminTabs } from './AdminTabs'

export const metadata: Metadata = { title: 'Admin', robots: { index: false } }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin()
  return (
    <>
      <section className="ph-head sec-d" style={{ paddingBlock: 'clamp(28px,4vw,48px)' }}>
        <div className="w" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'end', gap: 16, flexWrap: 'wrap' }}>
          <div><span className="eyebrow">Panel admin</span><h1 style={{ fontSize: 'clamp(30px,4vw,48px)' }}>Kelola toko</h1></div>
          <form action={logout}><button className="btn g sm" type="submit">Keluar</button></form>
        </div>
      </section>
      <section className="band sec-l" style={{ paddingTop: 28 }}>
        <div className="w adm">
          <AdminTabs />
          <div className="panel">{children}</div>
        </div>
      </section>
    </>
  )
}
