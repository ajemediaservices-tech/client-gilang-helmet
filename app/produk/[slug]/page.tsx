import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { AddToCart } from './AddToCart'
import { ProductGrid } from '@/components/ProductCard'
import { Badge, ProductImage } from '@/components/ProductImage'
import { getProduct, getSettings } from '@/lib/data'
import { createPublicClient } from '@/lib/supabase/server'
import { rp, siteUrl } from '@/lib/format'
import { CATEGORIES, type Product } from '@/lib/types'

export const revalidate = 60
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
      <section className="w band">
        <p className="crumb"><Link href="/">Beranda</Link> / <Link href={`/produk?kategori=${p.category}`}>{CATEGORIES[p.category]}</Link> / {p.name}</p>
        <div className="dt">
          <div className="m"><ProductImage p={p} sizes="(max-width:800px) 100vw, 50vw" priority /><Badge p={p} /></div>
          <div>
            <h1>{p.name}</h1>
            <p className="pr" style={{ fontSize: 22, margin: '16px 0 6px' }}>{p.compare_price && p.compare_price > p.price ? <s>{rp(p.compare_price)}</s> : null}<b>{rp(p.price)}</b></p>
            <p className="note">{CATEGORIES[p.category]} · {p.stock > 0 ? `Stok tersedia: ${p.stock}` : 'Stok habis'}</p>
            <AddToCart p={{ id: p.id, slug: p.slug, name: p.name, price: p.price, image_url: p.image_url, category: p.category, stock: p.stock, sizes: p.sizes }} />
            <hr className="rule" style={{ margin: '32px 0 20px' }} />
            <h2 style={{ fontSize: 22, marginBottom: 10 }}>Deskripsi</h2>
            <p style={{ whiteSpace: 'pre-line' }}>{p.description}</p>
          </div>
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      </section>
      {rel.data?.length ? <section className="w band"><h2 style={{ marginBottom: 22 }}>Produk serupa</h2><ProductGrid items={rel.data as Product[]} /></section> : null}
    </>
  )
}
