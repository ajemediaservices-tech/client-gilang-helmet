import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ActionForm } from '@/components/ActionForm'
import { SubmitButton } from '@/components/SubmitButton'
import { requireAdmin } from '@/lib/auth'
import { CATEGORIES, type Product } from '@/lib/types'
import { saveProduct } from '../../../actions'

export default async function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sb = await requireAdmin()
  let p: Partial<Product> = { category: 'helm', label: '', stock: 1, sizes: [], published: true, featured: false }
  if (id !== 'baru') {
    const { data } = await sb.from('products').select('*').eq('id', id).maybeSingle()
    if (!data) notFound()
    p = data as Product
  }
  return (
    <>
      <p className="crumb"><Link href="/admin">Produk</Link> / {id === 'baru' ? 'Tambah' : 'Ubah'}</p>
      <h2 style={{ marginBottom: 20 }}>{id === 'baru' ? 'Tambah produk' : p.name}</h2>
      <ActionForm action={saveProduct} style={{ maxWidth: 760 }}>
        {p.id ? <input type="hidden" name="id" value={p.id} /> : null}
        <div className="f"><label htmlFor="pn">Nama produk</label><input id="pn" name="name" required defaultValue={p.name} maxLength={160} /></div>
        <div className="f"><label htmlFor="psl">Slug URL</label><input id="psl" name="slug" defaultValue={p.slug} pattern="[a-z0-9\-]*" /><p className="hint">Alamat halaman: /produk/slug. Kosongkan agar dibuat dari nama.</p></div>
        <div className="g2">
          <div className="f"><label htmlFor="pc">Kategori</label><select id="pc" name="category" defaultValue={p.category}>{Object.entries(CATEGORIES).map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
          <div className="f"><label htmlFor="pb">Label</label><select id="pb" name="label" defaultValue={p.label}><option value="">Tanpa label</option><option>Sale</option><option>Baru</option></select></div>
          <div className="f"><label htmlFor="pp">Harga (Rp)</label><input id="pp" name="price" type="number" min={0} step={1000} required defaultValue={p.price} /></div>
          <div className="f"><label htmlFor="po">Harga coret (Rp, opsional)</label><input id="po" name="compare_price" type="number" min={0} step={1000} defaultValue={p.compare_price ?? ''} /></div>
          <div className="f"><label htmlFor="ps">Stok</label><input id="ps" name="stock" type="number" min={0} required defaultValue={p.stock} /><p className="hint">Stok 0 otomatis berlabel Habis.</p></div>
          <div className="f"><label htmlFor="pz">Ukuran</label><input id="pz" name="sizes" defaultValue={p.sizes?.join(', ')} placeholder="M, L, XL" /><p className="hint">Pisahkan dengan koma. Kosongkan jika tanpa ukuran.</p></div>
        </div>
        <div className="f"><label htmlFor="pd">Deskripsi</label><textarea id="pd" name="description" defaultValue={p.description} style={{ minHeight: 160 }} /><p className="hint">Cantumkan nomor SNI, bahan, berat, dan isi kemasan.</p></div>
        <div className="f"><label htmlFor="pi">Foto produk</label><input id="pi" name="image" type="file" accept="image/jpeg,image/png,image/webp" />
          <p className="hint">Rasio 4:5 tampil paling rapi, maksimal 5 MB.</p>
          {p.image_url ? <label className="check" style={{ marginTop: 8 }}><input type="checkbox" name="remove_image" /> Hapus foto saat ini</label> : null}</div>
        <label className="check f"><input type="checkbox" name="featured" defaultChecked={p.featured} /> Tampilkan di Seri terbaru beranda</label>
        <label className="check f"><input type="checkbox" name="published" defaultChecked={p.published} /> Tampil di toko</label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><SubmitButton pending="Menyimpan...">Simpan produk</SubmitButton><Link className="btn g" href="/admin">Batal</Link></div>
      </ActionForm>
    </>
  )
}
