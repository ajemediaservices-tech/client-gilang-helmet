import Link from 'next/link'
import { DeleteForm } from '@/components/DeleteForm'
import { requireAdmin } from '@/lib/auth'
import { fdate } from '@/lib/format'
import { deletePost } from '../../actions'

export default async function AdminPosts() {
  const sb = await requireAdmin()
  const { data, error } = await sb.from('posts').select('id,slug,title,published,published_at').order('published_at', { ascending: false })
  return (
    <>
      <div className="sh"><p className="note">Judul, slug, dan meta description dipakai untuk SEO halaman artikel.</p><Link className="btn" href="/admin/artikel/baru">Tulis artikel</Link></div>
      {error ? <p className="alert">Gagal memuat artikel: {error.message}</p> : data?.length ? (
        <table className="stack">
          <thead><tr><th>Judul</th><th>Slug</th><th>Tanggal terbit</th><th>Status</th><th><span className="sr">Aksi</span></th></tr></thead>
          <tbody>{data.map((p) => (
            <tr key={p.id}>
              <td data-l="Judul"><Link href={`/artikel/${p.slug}`}>{p.title}</Link></td><td data-l="Slug">{p.slug}</td><td data-l="Tanggal">{fdate(p.published_at)}</td><td data-l="Status">{p.published ? 'Terbit' : 'Draf'}</td>
              <td><div className="acts"><Link className="btn sm g" href={`/admin/artikel/${p.id}`}>Ubah</Link><DeleteForm action={deletePost} value={p.id} what={`artikel ${p.title}`} /></div></td>
            </tr>
          ))}</tbody>
        </table>
      ) : <div className="empty"><h3>Belum ada artikel</h3></div>}
    </>
  )
}
