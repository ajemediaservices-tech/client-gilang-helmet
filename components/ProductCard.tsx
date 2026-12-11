import Link from 'next/link'
import { rp } from '@/lib/format'
import type { Product } from '@/lib/types'
import { Badge, ProductImage } from './ProductImage'

export function ProductCard({ p, reveal = true }: { p: Product; reveal?: boolean }) {
  const out = p.stock <= 0
  return (
    <Link className="card" href={`/produk/${p.slug}`} data-reveal={reveal || undefined}>
      <div className="m">
        <ProductImage p={p} />
        <Badge p={p} />
        <span className="ov" aria-hidden="true"><small>{out ? 'Stok habis' : p.sizes.length ? `Ukuran ${p.sizes.join(' · ')}` : 'Lihat detail'}</small><b>&#8594;</b></span>
      </div>
      <div className="info">
        <h3>{p.name}</h3>
        <p className="pr"><b>{rp(p.price)}</b>{p.compare_price && p.compare_price > p.price ? <s>{rp(p.compare_price)}</s> : null}</p>
        {p.sizes.length ? <span className="sizes">Ukuran {p.sizes.join(', ')}</span> : null}
      </div>
    </Link>
  )
}

export function ProductGrid({ items }: { items: Product[] }) {
  return <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} />)}</div>
}
