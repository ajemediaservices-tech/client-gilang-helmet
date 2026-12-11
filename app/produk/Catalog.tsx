'use client'
import Link from 'next/link'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useMemo } from 'react'
import { ProductCard } from '@/components/ProductCard'
import type { Product } from '@/lib/types'

const PER = 12
const STOCK: [string, string][] = [['', 'Semua'], ['ada', 'Tersedia'], ['habis', 'Habis']]

/** Katalog dengan filter di browser. Pilihan filter disimpan di alamat (?stok=…) supaya bisa dibagikan. */
export function Catalog({ items }: { items: Product[] }) {
  const sp = useSearchParams(), router = useRouter(), path = usePathname()
  const f = { stok: sp.get('stok') ?? '', harga: sp.get('harga') ?? '', urut: sp.get('urut') ?? '', q: sp.get('q') ?? '', hal: Math.max(1, Number(sp.get('hal')) || 1) }
  const set = (k: string, v: string) => {
    const u = new URLSearchParams(sp.toString())
    if (v) u.set(k, v); else u.delete(k)
    if (k !== 'hal') u.delete('hal')
    router.replace(u.size ? `${path}?${u}` : path, { scroll: k === 'hal' })
  }
  const list = useMemo(() => {
    const q = f.q.toLowerCase()
    let l = items.filter((p) =>
      (!q || p.name.toLowerCase().includes(q)) &&
      (f.stok !== 'ada' || p.stock > 0) && (f.stok !== 'habis' || p.stock <= 0) &&
      (f.harga !== 'a' || p.price < 500000) && (f.harga !== 'b' || (p.price >= 500000 && p.price <= 1000000)) && (f.harga !== 'c' || p.price > 1000000))
    if (f.urut === 'murah') l = [...l].sort((a, b) => a.price - b.price)
    else if (f.urut === 'mahal') l = [...l].sort((a, b) => b.price - a.price)
    else if (f.urut === 'nama') l = [...l].sort((a, b) => a.name.localeCompare(b.name))
    return l
  }, [items, f.q, f.stok, f.harga, f.urut])
  const pages = Math.max(1, Math.ceil(list.length / PER))
  const page = Math.min(f.hal, pages)
  const shown = list.slice((page - 1) * PER, page * PER)

  return (
    <>
      <div className="fl">
        <div role="group" aria-label="Ketersediaan">
          {STOCK.map(([v, t]) => <button key={v} type="button" className="chip" aria-pressed={f.stok === v} onClick={() => set('stok', v)}>{t}</button>)}
          <label htmlFor="fharga" className="sr">Harga</label>
          <select id="fharga" value={f.harga} onChange={(e) => set('harga', e.target.value)}>
            <option value="">Semua harga</option><option value="a">Di bawah Rp500.000</option><option value="b">Rp500.000 sampai Rp1.000.000</option><option value="c">Di atas Rp1.000.000</option>
          </select>
          <label htmlFor="furut" className="sr">Urutkan</label>
          <select id="furut" value={f.urut} onChange={(e) => set('urut', e.target.value)}>
            <option value="">Unggulan</option><option value="murah">Harga terendah</option><option value="mahal">Harga tertinggi</option><option value="nama">Nama A sampai Z</option>
          </select>
        </div>
        <div>
          <form className="srch" role="search" onSubmit={(e) => { e.preventDefault(); set('q', String(new FormData(e.currentTarget).get('q') ?? '').trim()) }}>
            <label htmlFor="fq" className="sr">Cari helm</label>
            <input id="fq" name="q" type="search" placeholder="Cari helm" defaultValue={f.q} key={f.q} />
            <button type="submit" aria-label="Cari"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></button>
          </form>
          <span className="note" aria-live="polite">{list.length} helm</span>
        </div>
      </div>
      {shown.length ? <>
        <div className="grid">{shown.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        {pages > 1 ? <nav className="pg" aria-label="Halaman">{Array.from({ length: pages }, (_, i) => (
          <a key={i} href={`?hal=${i + 1}`} aria-current={i + 1 === page ? 'page' : undefined} onClick={(e) => { e.preventDefault(); set('hal', String(i + 1)) }}>{i + 1}</a>
        ))}</nav> : null}
      </> : items.length ? <div className="empty"><h3>Tidak ada helm yang cocok</h3><p>Ubah filter atau kata kunci untuk melihat helm lain.</p><Link className="btn g" href="/produk">Hapus semua filter</Link></div>
        : <div className="empty"><h3>Belum ada helm</h3><p>Helm yang ditambahkan di admin akan tampil di sini.</p></div>}
    </>
  )
}
