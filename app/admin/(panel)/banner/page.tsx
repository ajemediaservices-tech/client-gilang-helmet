import Image from 'next/image'
import Link from 'next/link'
import { DeleteForm } from '@/components/DeleteForm'
import { requireAdmin } from '@/lib/auth'
import type { Banner } from '@/lib/types'
import { deleteBanner } from '../../actions'

export default async function AdminBanners() {
  const sb = await requireAdmin()
  const { data, error } = await sb.from('banners').select('*').order('sort').order('created_at')
  const items = (data ?? []) as Banner[]
  return (
    <>
      <div className="sh"><p className="note" style={{ maxWidth: '60ch' }}>Desain promo yang tampil sebagai slider di atas beranda, diurutkan dari angka urutan terkecil. Ukuran gambar ideal 1600 × 700 piksel. Jika tidak ada banner aktif, beranda memakai banner bawaan.</p><Link className="btn" href="/admin/banner/baru">Tambah banner</Link></div>
      {error ? <p className="alert">Gagal memuat banner: {error.message}</p> : items.length ? (
        <table className="stack">
          <thead><tr><th>Gambar</th><th>Judul</th><th>Tautan</th><th>Urutan</th><th>Status</th><th><span className="sr">Aksi</span></th></tr></thead>
          <tbody>{items.map((b) => (
            <tr key={b.id}>
              <td data-l="Gambar">{b.image_url ? <Image src={b.image_url} alt="" width={112} height={49} style={{ objectFit: 'cover' }} /> : <span className="note">Tanpa gambar</span>}</td>
              <td data-l="Judul">{b.title}</td><td data-l="Tautan">{b.cta_link || '-'}</td><td data-l="Urutan" className="n">{b.sort}</td><td data-l="Status">{b.active ? 'Aktif' : 'Nonaktif'}</td>
              <td><div className="acts"><Link className="btn sm g" href={`/admin/banner/${b.id}`}>Ubah</Link><DeleteForm action={deleteBanner} value={b.id} what={`banner ${b.title}`} /></div></td>
            </tr>
          ))}</tbody>
        </table>
      ) : <div className="empty"><h3>Belum ada banner marketing</h3><p>Unggah desain promo untuk tampil di slider beranda.</p></div>}
    </>
  )
}
