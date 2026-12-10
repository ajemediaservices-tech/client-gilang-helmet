import Image from 'next/image'
import { Art } from './Art'
import type { Product } from '@/lib/types'

export function ProductImage({ p, sizes = '(max-width:700px) 50vw, 25vw', priority = false }: { p: Pick<Product, 'name' | 'image_url' | 'category'>; sizes?: string; priority?: boolean }) {
  if (p.image_url) return <Image src={p.image_url} alt={p.name} fill sizes={sizes} style={{ objectFit: 'cover' }} priority={priority} />
  return <div className="ph"><Art category={p.category} /><span>Foto belum diunggah</span></div>
}

export function Badge({ p }: { p: Pick<Product, 'stock' | 'label'> }) {
  if (p.stock <= 0) return <span className="bd o">Habis</span>
  return p.label ? <span className="bd">{p.label}</span> : null
}
