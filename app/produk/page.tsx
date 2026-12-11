import type { Metadata } from 'next'
import { Suspense } from 'react'
import { Catalog } from './Catalog'
import { PageHead } from '@/components/PageHead'
import { createPublicClient } from '@/lib/supabase/server'
import { SHOP_CATEGORIES, type Product } from '@/lib/types'

// Halaman katalog di-cache (ISR) dan diperbarui tiap 60 detik atau saat admin menyimpan perubahan.
// Filter, urutan, pencarian, dan halaman diproses di browser, jadi tidak perlu ke server setiap klik.
export const revalidate = 60
export const metadata: Metadata = {
  title: 'Katalog helm',
  description: 'Katalog helm open face, full face, dan half face. Lihat harga, ukuran, dan stok terbaru.',
  alternates: { canonical: '/produk' },
}

export default async function Products() {
  let items: Product[] = [], failed = false
  try {
    const r = await createPublicClient().from('products').select('*').in('category', SHOP_CATEGORIES)
      .order('featured', { ascending: false }).order('created_at', { ascending: false }).limit(500)
    if (r.error) failed = true
    items = (r.data ?? []) as Product[]
  } catch { failed = true }
  return (
    <>
      <PageHead title="Katalog helm" lead="Pilih helm, cek ukuran yang tersedia, lalu pesan. Pembayaran lewat transfer bank atau QRIS." crumbs={[['Katalog helm']]} />
      <section className="band sec-l" style={{ paddingTop: 8 }}><div className="w">
        {failed ? <div className="empty"><h3>Katalog gagal dimuat</h3><p>Coba muat ulang halaman.</p></div>
          : <Suspense fallback={<Catalog items={items} />}><Catalog items={items} /></Suspense>}
      </div></section>
    </>
  )
}
