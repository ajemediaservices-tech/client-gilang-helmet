import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ActionForm } from '@/components/ActionForm'
import { DeleteForm } from '@/components/DeleteForm'
import { SubmitButton } from '@/components/SubmitButton'
import { requireAdmin } from '@/lib/auth'
import { fdate, rp, waLink } from '@/lib/format'
import { ORDER_STATUS } from '@/lib/types'
import { deleteOrder, updateOrder } from '../../../actions'

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sb = await requireAdmin()
  const { data: o } = await sb.from('orders').select('*, order_items(*)').eq('id', id).maybeSingle()
  if (!o) notFound()
  const proof = o.proof_path ? (await sb.storage.from('proofs').createSignedUrl(o.proof_path, 600)).data?.signedUrl : null
  const items = (o.order_items ?? []) as { id: number; name: string; price: number; size: string | null; qty: number }[]
  const toBuyer = waLink(o.whatsapp, `Halo ${o.customer_name}, pesanan ${o.code}: ongkos kirim ${o.shipping_cost != null ? rp(o.shipping_cost) : '...'}, total bayar ${rp(o.subtotal + (o.shipping_cost ?? 0))}.`)
  return (
    <>
      <p className="crumb"><Link href="/admin/pesanan">Pesanan</Link> / {o.code}</p>
      <div className="two">
        <div>
          <h2 style={{ marginBottom: 6 }}>{o.code}</h2>
          <p className="note">{fdate(o.created_at)} · {o.payment_method} · {o.shipping_method}</p>
          <p><b>{o.customer_name}</b><br />WhatsApp: {o.whatsapp}{o.email ? <><br />Email: {o.email}</> : null}<br />{o.address}, {o.city}, {o.province} {o.postal_code}</p>
          {items.map((it) => <div className="ln" key={it.id}><span>{it.name}{it.size ? ` (${it.size})` : ''} × {it.qty}</span><b>{rp(it.price * it.qty)}</b></div>)}
          <hr className="rule" style={{ margin: '8px 0' }} />
          <div className="ln"><span>Total produk</span><b>{rp(o.subtotal)}</b></div>
          {o.note ? <p style={{ marginTop: 10 }}>Catatan pembeli: {o.note}</p> : null}
          {toBuyer ? <p style={{ marginTop: 16 }}><a className="btn g" href={toBuyer} target="_blank" rel="noopener noreferrer">Kirim tagihan ke WhatsApp pembeli</a></p> : null}
          <h3 style={{ margin: '24px 0 10px' }}>Bukti pembayaran</h3>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {proof ? <a href={proof} target="_blank" rel="noopener noreferrer"><img src={proof} alt={`Bukti pembayaran ${o.code}`} width={280} height={360} style={{ width: 280, height: 'auto', border: '1.5px solid var(--ink)' }} /></a> : <p className="note">Belum ada bukti pembayaran.</p>}
        </div>
        <div>
          <ActionForm action={updateOrder} style={{ border: '2px solid var(--ink)', padding: 22 }}>
            <input type="hidden" name="id" value={o.id} />
            <div className="f"><label htmlFor="os">Status</label><select id="os" name="status" defaultValue={o.status}>{ORDER_STATUS.map((s) => <option key={s}>{s}</option>)}</select></div>
            <div className="f"><label htmlFor="og">Ongkos kirim (Rp)</label><input id="og" name="shipping_cost" type="number" min={0} step={500} defaultValue={o.shipping_cost ?? ''} /><p className="hint">Setelah diisi, total bayar tampil di halaman pembayaran pembeli.</p></div>
            <div className="f"><label htmlFor="or">Nomor resi</label><input id="or" name="tracking_number" defaultValue={o.tracking_number} /></div>
            <SubmitButton pending="Menyimpan...">Simpan perubahan</SubmitButton>
          </ActionForm>
          <div style={{ marginTop: 24 }}><DeleteForm action={deleteOrder} value={o.id} label="Hapus pesanan" what={`pesanan ${o.code}`} /></div>
          <p className="note" style={{ marginTop: 8 }}>Menghapus pesanan tidak mengembalikan stok. Untuk pesanan batal, ubah status dan sesuaikan stok di menu Produk.</p>
        </div>
      </div>
    </>
  )
}
