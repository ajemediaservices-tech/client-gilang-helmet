import type { Metadata } from 'next'
import Link from 'next/link'
import { Suspense } from 'react'
import { ProductGrid } from '@/components/ProductCard'
import { FilterBar } from './FilterBar'
import { createPublicClient } from '@/lib/supabase/server'
import { CATEGORIES, type Category, type Product } from '@/lib/types'

type SP = Promise<Record<string, string | undefined>>
const PER = 12

export async function generateMetadata({ searchParams }: { searchParams: SP }): Promise<Metadata> {
  const sp = await searchParams
  const cat = CATEGORIES[sp.kategori as Category]
  return {
    title: cat ?? 'Semua produk',
    description: `${cat ?? 'Helm, sarung tangan, goggle, dan aksesoris'} untuk berkendara. Lihat harga dan stok terbaru.`,
    alternates: { canonical: cat ? `/produk?kategori=${sp.kategori}` : '/produk' },
    robots: sp.q || sp.hal || sp.stok || sp.harga || sp.urut ? { index: false, follow: true } : undefined,
  }
}

export default async function Products({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const cat = sp.kategori && sp.kategori in CATEGORIES ? (sp.kategori as Category) : null
  const page = Math.max(1, Number(sp.hal) || 1)
  let q = createPublicClient().from('products').select('*', { count: 'exact' })
  if (cat) q = q.eq('category', cat)
  if (sp.q) q = q.ilike('name', `%${sp.q.replace(/[%_,()]/g, ' ')}%`)
  if (sp.stok === 'ada') q = q.gt('stock', 0)
  if (sp.stok === 'habis') q = q.eq('stock', 0)
  if (sp.harga === 'a') q = q.lt('price', 250000)
  if (sp.harga === 'b') q = q.gte('price', 250000).lte('price', 500000)
  if (sp.harga === 'c') q = q.gt('price', 500000)
  if (sp.urut === 'murah') q = q.order('price')
  else if (sp.urut === 'mahal') q = q.order('price', { ascending: false })
  else if (sp.urut === 'nama') q = q.order('name')
  else q = q.order('featured', { ascending: false }).order('created_at', { ascending: false })
  let items: Product[] = [], count = 0, failed = false
  try {
    const r = await q.range((page - 1) * PER, page * PER - 1)
    if (r.error) failed = true
    items = (r.data ?? []) as Product[]; count = r.count ?? 0
  } catch { failed = true }
  const pages = Math.max(1, Math.ceil(count / PER))
  const href = (p: number) => { const u = new URLSearchParams(Object.entries(sp).filter(([, v]) => v) as [string, string][]); u.set('hal', String(p)); return `/produk?${u}` }

  return (
    <section className="w band">
      <h1>{cat ? CATEGORIES[cat] : sp.q ? `Hasil untuk "${sp.q}"` : 'Semua produk'}</h1>
      <p className="note" style={{ marginTop: 10 }}>Helm, kacamata, sarung tangan, dan perlengkapan berkendara lainnya.</p>
      <Suspense fallback={<div className="fl" />}><FilterBar count={count} /></Suspense>
      {failed ? <div className="empty"><h3>Katalog gagal dimuat</h3><p>Coba muat ulang halaman.</p></div>
        : items.length ? <>
          <ProductGrid items={items} />
          {pages > 1 ? <nav className="pg" aria-label="Halaman">{Array.from({ length: pages }, (_, i) => <Link key={i} href={href(i + 1)} aria-current={i + 1 === page ? 'page' : undefined}>{i + 1}</Link>)}</nav> : null}
        </> : <div className="empty"><h3>Tidak ada produk yang cocok</h3><p>Ubah filter atau kata kunci untuk melihat produk lain.</p><Link className="btn g" href="/produk">Hapus semua filter</Link></div>}
    </section>
  )
}
