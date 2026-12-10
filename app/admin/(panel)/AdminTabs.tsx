'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const TABS = [['/admin', 'Produk'], ['/admin/banner', 'Banner marketing'], ['/admin/artikel', 'Artikel'], ['/admin/pesanan', 'Pesanan'], ['/admin/pesan', 'Pesan'], ['/admin/pengaturan', 'Pengaturan toko']] as const

export function AdminTabs() {
  const p = usePathname()
  const active = (h: string) => (h === '/admin' ? p === '/admin' || p.startsWith('/admin/produk') : p.startsWith(h))
  return <nav className="at" aria-label="Menu admin">{TABS.map(([h, l]) => <Link key={h} href={h} aria-current={active(h) ? 'page' : undefined}>{l}</Link>)}</nav>
}
