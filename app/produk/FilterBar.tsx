'use client'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

const STOCK: [string, string][] = [['', 'Semua'], ['ada', 'Tersedia'], ['habis', 'Habis']]

export function FilterBar({ count, q }: { count: number; q: string }) {
  const sp = useSearchParams(), router = useRouter(), path = usePathname()
  const set = (k: string, v: string) => {
    const u = new URLSearchParams(sp.toString())
    if (v) u.set(k, v); else u.delete(k)
    u.delete('hal')
    router.push(`${path}?${u}`, { scroll: false })
  }
  return (
    <div className="fl">
      <div role="group" aria-label="Ketersediaan">
        {STOCK.map(([v, t]) => <button key={v} type="button" className="chip" aria-pressed={(sp.get('stok') ?? '') === v} onClick={() => set('stok', v)}>{t}</button>)}
        <label htmlFor="fharga" className="sr">Harga</label>
        <select id="fharga" value={sp.get('harga') ?? ''} onChange={(e) => set('harga', e.target.value)}>
          <option value="">Semua harga</option><option value="a">Di bawah Rp500.000</option><option value="b">Rp500.000 sampai Rp1.000.000</option><option value="c">Di atas Rp1.000.000</option>
        </select>
        <label htmlFor="furut" className="sr">Urutkan</label>
        <select id="furut" value={sp.get('urut') ?? ''} onChange={(e) => set('urut', e.target.value)}>
          <option value="">Unggulan</option><option value="murah">Harga terendah</option><option value="mahal">Harga tertinggi</option><option value="nama">Nama A sampai Z</option>
        </select>
      </div>
      <div>
        <form className="srch" role="search" onSubmit={(e) => { e.preventDefault(); set('q', String(new FormData(e.currentTarget).get('q') ?? '').trim()) }}>
          <label htmlFor="fq" className="sr">Cari helm</label>
          <input id="fq" name="q" type="search" placeholder="Cari helm" defaultValue={q} />
          <button type="submit" aria-label="Cari"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></button>
        </form>
        <span className="note" aria-live="polite">{count} helm</span>
      </div>
    </div>
  )
}
