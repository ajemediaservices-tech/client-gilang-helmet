import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AddToCart } from './AddToCart'
import { ProductGrid } from '@/components/ProductCard'
import { Badge, ProductImage } from '@/components/ProductImage'
import { getProduct, getSettings } from '@/lib/data'
import { createPublicClient } from '@/lib/supabase/server'
import { rp, siteUrl } from '@/lib/format'
import { CATEGORIES, SHOP_CATEGORIES, type Product } from '@/lib/types'

export const revalidate = 60

// Halaman detail dibuat saat build untuk data yang sudah ada, lalu di-cache. Slug baru dibuat saat pertama dibuka.
export const dynamicParams = true
export async function generateStaticParams() {
  try {
    const { data } = await createPublicClient().from('products').select('slug').in('category', SHOP_CATEGORIES).limit(1000)
    return (data ?? []).map((x) => ({ slug: x.slug as string }))
  } catch {
    return []
  }
}
type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { data: p } = await getProduct((await params).slug)
  if (!p) return { title: 'Produk tidak ditemukan' }
  return {
    title: p.name,
    description: p.description.slice(0, 155),
    alternates: { canonical: `/produk/${p.slug}` },
    openGraph: { title: p.name, description: p.description.slice(0, 155), images: p.image_url ? [p.image_url] : undefined },
  }
}

export default async function ProductPage({ params }: { params: Params }) {
  const { slug } = await params
  const { data: p, error } = await getProduct(slug)
  if (error) return <section className="w band"><div className="empty"><h3>Produk gagal dimuat</h3><p>Coba muat ulang halaman.</p></div></section>
  if (!p) notFound()
  const [s, rel] = await Promise.all([
    getSettings(),
    createPublicClient().from('products').select('*').eq('category', p.category).neq('id', p.id).gt('stock', 0).limit(4),
  ])
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product', name: p.name, description: p.description, image: p.image_url || undefined,
    brand: { '@type': 'Brand', name: s.name }, category: CATEGORIES[p.category],
    offers: { '@type': 'Offer', priceCurrency: 'IDR', price: p.price, url: `${siteUrl()}/produk/${p.slug}`, availability: p.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' },
  }
  return (
    <>
      <section className="band sec-l" style={{ paddingTop: 'clamp(24px,3vw,40px)' }}><div className="w">
        <p className="crumb"><Link href="/">Beranda</Link> / <Link href="/produk">Katalog helm</Link> / {p.name}</p>
        <div className="dt">
          <div className="m"><ProductImage p={p} sizes="(max-width:800px) 100vw, 50vw" priority /><Badge p={p} /></div>
          <div className="side">
            <span className="eyebrow">{p.label === 'Baru' ? 'Helm baru' : p.label === 'Sale' ? 'Sedang diskon' : CATEGORIES[p.category] ?? 'Helm'}</span>
            <h1 style={{ fontSize: 'clamp(30px,4vw,48px)' }}>{p.name}</h1>
            <p style={{ display: 'flex', gap: 12, alignItems: 'baseline', flexWrap: 'wrap', margin: '18px 0 6px' }}><b style={{ fontSize: 28, color: 'var(--ink)', fontWeight: 800 }}>{rp(p.price)}</b>{p.compare_price && p.compare_price > p.price ? <s className="note" style={{ fontSize: 16 }}>{rp(p.compare_price)}</s> : null}</p>
            <p className="note">{p.stock > 0 ? `Stok tersedia: ${p.stock}` : 'Stok habis'}</p>
            <AddToCart p={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image_url: p.image_url, category: p.category, stock: p.stock, sizes: p.sizes }} />
            <div className="box" style={{ marginTop: 28 }}>
              <h2 style={{ fontSize: 20, marginBottom: 10 }}>Deskripsi</h2>
              <p style={{ whiteSpace: 'pre-line', margin: 0 }}>{p.description}</p>
            </div>
            <p className="note" style={{ marginTop: 16 }}>Belum yakin ukurannya? Baca <Link href="/artikel/cara-mengukur-kepala-untuk-ukuran-helm">cara mengukur kepala</Link> atau <Link href="/hubungi-kami">tanya admin</Link>.</p>
          </div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      </div></section>
      {rel.data?.length ? <section className="band sec-d"><div className="w"><div className="st"><h2>Helm lainnya</h2><Link className="link" href="/produk">Semua helm <span className="arr" aria-hidden="true">&#8594;</span></Link></div><ProductGrid items={rel.data as Product[]} /></div></section> : null}
    </>
  )
}
