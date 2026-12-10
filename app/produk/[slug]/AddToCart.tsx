'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { useCart } from '@/components/Cart'
import type { Product } from '@/lib/types'

export function AddToCart({ p }: { p: Pick<Product, 'id' | 'slug' | 'name' | 'price' | 'image_url' | 'category' | 'stock' | 'sizes'> }) {
  const { add } = useCart()
  const router = useRouter()
  const [size, setSize] = useState(p.sizes[0] ?? '')
  const [qty, setQty] = useState(1)
  const [msg, setMsg] = useState('')
  const out = p.stock <= 0
  const put = () => {
    const n = add({ productId: p.id, slug: p.slug, name: p.name, price: p.price, image: p.image_url, category: p.category, size, stock: p.stock }, qty)
    return n
  }
  return (
    <form style={{ marginTop: 24 }} onSubmit={(e) => { e.preventDefault(); put(); setMsg('Masuk keranjang.') }}>
      {p.sizes.length ? (
        <fieldset>
          <legend style={{ font: '600 14px var(--text)', textTransform: 'none', marginBottom: 8 }}>Ukuran</legend>
          <div className="sz">{p.sizes.map((s, i) => (
            <span key={s}><input type="radio" name="size" id={'sz' + i} value={s} checked={size === s} onChange={() => setSize(s)} /><label htmlFor={'sz' + i}>{s}</label></span>
          ))}</div>
        </fieldset>
      ) : null}
      <label htmlFor="dq">Jumlah</label>
      <div className="qty">
        <button type="button" aria-label="Kurangi" disabled={qty <= 1} onClick={() => setQty(qty - 1)}>&#8722;</button>
        <input id="dq" type="number" inputMode="numeric" min={1} max={Math.max(1, p.stock)} value={qty} onChange={(e) => setQty(Math.max(1, Math.min(p.stock || 1, Number(e.target.value) || 1)))} />
        <button type="button" aria-label="Tambah" disabled={qty >= p.stock} onClick={() => setQty(qty + 1)}>+</button>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 24 }}>
        <button className="btn" type="submit" disabled={out}>{out ? 'Stok habis' : 'Masukkan ke keranjang'}</button>
        <button className="btn g" type="button" disabled={out} onClick={() => { put(); router.push('/checkout') }}>Beli sekarang</button>
      </div>
      <p aria-live="polite" style={{ marginTop: 12, fontWeight: 600 }}>{msg}</p>
    </form>
  )
}
