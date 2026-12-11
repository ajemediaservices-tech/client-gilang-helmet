import Link from 'next/link'
import { DeleteForm } from '@/components/DeleteForm'
import { ProductImage } from '@/components/ProductImage'
import { requireAdmin } from '@/lib/auth'
import { rp } from '@/lib/format'
import { CATEGORIES, type Product } from '@/lib/types'
import { deleteProduct } from '../actions'

export default async function AdminProducts() {
  const sb = await requireAdmin()
  const { data, error } = await sb.from('products').select('*').order('created_at', { ascending: false })
  const items = (data ?? []) as Product[]
  return (
    <>
      <div className="sh"><p className="note">Produk bertanda Seri terbaru tampil lebih dulu di beranda.</p><Link className="btn" href="/admin/produk/baru">Tambah produk</Link></div>
      {error ? <p className="alert">Gagal memuat produk: {error.message}</p> : items.length ? (
        <table className="stack">
          <thead><tr><th><span className="sr">Foto</span></th><th>Nama</th><th>Kategori</th><th>Harga</th><th>Stok</th><th>Status</th><th><span className="sr">Aksi</span></th></tr></thead>
          <tbody>{items.map((p) => (
            <tr key={p.id}>
              <td data-l="Foto"><div className="tn"><ProductImage p={p} sizes="56px" /></div></td>
              <td data-l="Nama">{p.name}</td>
              <td data-l="Kategori">{CATEGORIES[p.category] ?? <span className="note">{p.category}, tidak tampil di toko</span>}</td>
              <td data-l="Harga" className="n">{rp(p.price)}</td>
              <td data-l="Stok" className="n">{p.stock}</td>
              <td data-l="Status">{[!p.published && 'Disembunyikan', p.stock <= 0 ? 'Habis' : p.label, p.featured && 'Seri terbaru'].filter(Boolean).join(', ') || '-'}</td>
              <td><div className="acts"><Link className="btn sm g" href={`/admin/produk/${p.id}`}>Ubah</Link><DeleteForm action={deleteProduct} value={p.id} what={p.name} /></div></td>
            </tr>
          ))}</tbody>
        </table>
      ) : <div className="empty"><h3>Belum ada produk</h3><p>Tambahkan produk pertama.</p></div>}
    </>
  )
}
