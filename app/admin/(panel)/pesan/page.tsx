import { DeleteForm } from '@/components/DeleteForm'
import { requireAdmin } from '@/lib/auth'
import { fdate, waLink } from '@/lib/format'
import { deleteMessage } from '../../actions'

export default async function AdminMessages() {
  const sb = await requireAdmin()
  const { data, error } = await sb.from('messages').select('*').order('created_at', { ascending: false }).limit(200)
  if (error) return <p className="alert">Gagal memuat pesan: {error.message}</p>
  if (!data?.length) return <div className="empty"><h3>Belum ada pesan</h3><p>Pesan dari halaman Hubungi kami tersimpan di sini.</p></div>
  return (
    <table className="stack">
      <thead><tr><th>Tanggal</th><th>Nama</th><th>Topik</th><th>Pesan</th><th><span className="sr">Aksi</span></th></tr></thead>
      <tbody>{data.map((m) => {
        const wa = m.whatsapp ? waLink(m.whatsapp, `Halo ${m.name}, terima kasih sudah menghubungi kami.`) : ''
        return (
          <tr key={m.id}>
            <td data-l="Tanggal">{fdate(m.created_at)}</td><td data-l="Nama">{m.name}{m.whatsapp ? <div className="note">{m.whatsapp}</div> : null}</td>
            <td data-l="Topik">{m.topic}</td><td data-l="Pesan" style={{ whiteSpace: 'pre-line' }}>{m.body}</td>
            <td><div className="acts">{wa ? <a className="btn sm g" href={wa} target="_blank" rel="noopener noreferrer">Balas</a> : null}<DeleteForm action={deleteMessage} value={m.id} what={`pesan dari ${m.name}`} /></div></td>
          </tr>
        )
      })}</tbody>
    </table>
  )
}
