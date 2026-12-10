'use client'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { CATEGORIES } from '@/lib/types'

const SELECTS: [string, string, [string, string][]][] = [
  ['stok', 'Ketersediaan', [['', 'Semua'], ['ada', 'Tersedia'], ['habis', 'Habis']]],
  ['harga', 'Harga', [['', 'Semua'], ['a', 'di bawah Rp250.000'], ['b', 'Rp250.000 sampai Rp500.000'], ['c', 'di atas Rp500.000']]],
  ['kategori', 'Kategori', [['', 'Semua'], ...Object.entries(CATEGORIES)]],
]

export function FilterBar({ count }: { count: number }) {
  const sp = useSearchParams(), router = useRouter(), path = usePathname()
  const set = (k: string, v: string) => {
    const u = new URLSearchParams(sp.toString())
    if (v) u.set(k, v); else u.delete(k)
    u.delete('hal')
    router.push(`${path}?${u}`, { scroll: false })
  }
  const sel = (k: string, label: string, opts: [string, string][]) => (
    <div key={k}>
      <label htmlFor={'f' + k} className="sr">{label}</label>
      <select id={'f' + k} value={sp.get(k) ?? ''} onChange={(e) => set(k, e.target.value)}>
        {opts.map(([v, t]) => <option key={v} value={v}>{label}: {t}</option>)}
      </select>
    </div>
  )
  return (
    <div className="fl">
      <div>{SELECTS.map(([k, l, o]) => sel(k, l, o))}</div>
      <div>{sel('urut', 'Urutkan', [['', 'Unggulan'], ['murah', 'Harga terendah'], ['mahal', 'Harga tertinggi'], ['nama', 'Nama A sampai Z']])}<span className="note" style={{ paddingLeft: 10 }}>{count} produk</span></div>
    </div>
  )
}
