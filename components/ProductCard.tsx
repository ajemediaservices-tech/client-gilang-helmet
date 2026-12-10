import Link from 'next/link'
import { rp } from '@/lib/format'
import type { Product } from '@/lib/types'
import { Badge, ProductImage } from './ProductImage'

export function ProductCard({ p }: { p: Product }) {
  return (
    <Link className="card" href={`/produk/${p.slug}`} data-reveal>
      <div className="m"><ProductImage p={p} /><Badge p={p} /></div>
      <h3>{p.name}</h3>
      <p className="pr">{p.compare_price && p.compare_price > p.price ? <s>{rp(p.compare_price)}</s> : null}<b>{rp(p.price)}</b></p>
    </Link>
  )
}

export function ProductGrid({ items }: { items: Product[] }) {
  return <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
}
