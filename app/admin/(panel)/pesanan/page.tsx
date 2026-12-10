import Link from 'next/link'
import { requireAdmin } from '@/lib/auth'
import { fdate, rp } from '@/lib/format'
import { ORDER_STATUS } from '@/lib/types'

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status } = await searchParams
  const sb = await requireAdmin()
  let q = sb.from('orders').select('id,code,status,customer_name,whatsapp,city,payment_method,subtotal,shipping_cost,proof_path,created_at').order('created_at', { ascending: false }).limit(200)
  if (status) q = q.eq('status', status)
  const { data, error } = await q
  return (
    <>
      <nav className="sh" aria-label="Filter status" style={{ justifyContent: 'flex-start', gap: 8 }}>
        <Link className={'btn sm' + (status ? ' g' : '')} href="/admin/pesanan">Semua</Link>
        {ORDER_STATUS.map((s) => <Link key={s} className={'btn sm' + (status === s ? '' : ' g')} href={`/admin/pesanan?status=${encodeURIComponent(s)}`}>{s}</Link>)}
      </nav>
      {error ? <p className="alert">Gagal memuat pesanan: {error.message}</p> : data?.length ? (
        <table className="stack">
          <thead><tr><th>Nomor</th><th>Pembeli</th><th>Total produk</th><th>Ongkir</th><th>Status</th><th><span className="sr">Aksi</span></th></tr></thead>
          <tbody>{data.map((o) => (
            <tr key={o.id}>
              <td data-l="Nomor"><b>{o.code}</b><div className="note">{fdate(o.created_at)} · {o.payment_method}</div></td>
              <td data-l="Pembeli">{o.customer_name}<div className="note">{o.whatsapp} · {o.city}</div></td>
              <td data-l="Total" className="n">{rp(o.subtotal)}</td>
              <td data-l="Ongkir" className="n">{o.shipping_cost != null ? rp(o.shipping_cost) : <span className="note">Belum diisi</span>}</td>
              <td data-l="Status">{o.status}{o.proof_path ? <div className="note">Bukti diunggah</div> : null}</td>
              <td><div className="acts"><Link className="btn sm g" href={`/admin/pesanan/${o.id}`}>Kelola</Link></div></td>
            </tr>
          ))}</tbody>
        </table>
      ) : <div className="empty"><h3>Belum ada pesanan{status ? ` berstatus ${status}` : ''}</h3><p>Pesanan dari checkout akan muncul di sini.</p></div>}
    </>
  )
}
