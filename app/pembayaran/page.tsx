import type { Metadata } from 'next'
import Image from 'next/image'
import { CopyButton } from '@/components/CopyButton'
import { ProofForm, StatusForm } from '@/components/Forms'
import { getSettings } from '@/lib/data'
import { PageHead } from '@/components/PageHead'
import { createPublicClient } from '@/lib/supabase/server'
import { rp, waLink } from '@/lib/format'
import type { PublicOrder, Settings } from '@/lib/types'

export const metadata: Metadata = { title: 'Pembayaran', description: 'Metode pembayaran, rekening toko, dan cara konfirmasi pesanan.' }
type SP = Promise<Record<string, string | undefined>>

const Banks = ({ s }: { s: Settings }) => s.banks.length ? <>{s.banks.map((b) => (
  <div className="bk" key={b.bank + b.number}><div><b>{b.bank}</b><div className="d">{b.number}</div><span className="note">a.n. {b.holder}</span></div><CopyButton value={b.number.replace(/\s/g, '')} /></div>
))}</> : <p className="note">Rekening belum diatur. Admin dapat mengisinya di Pengaturan toko.</p>

const Qris = ({ s }: { s: Settings }) => s.qris_url
  ? <Image src={s.qris_url} alt={`Kode QRIS ${s.name}`} width={240} height={240} style={{ border: '2px solid var(--ink)', height: 'auto' }} />
  : <p className="note">Kode QRIS belum diunggah admin.</p>

export default async function Payment({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams
  const s = await getSettings()
  let order: PublicOrder | null = null
  if (sp.pesanan && sp.t && /^[0-9a-f-]{36}$/i.test(sp.t)) {
    const { data } = await createPublicClient().rpc('get_order', { p_code: sp.pesanan, p_token: sp.t })
    order = data as PublicOrder | null
  }
  const wa = order ? waLink(s.whatsapp, `Halo ${s.name}, saya ingin konfirmasi pembayaran pesanan ${order.code} atas nama ${order.customer_name}. Total produk ${rp(order.subtotal)}.`) : ''
  return (
    <>
    <PageHead title="Pembayaran" lead="Rekening toko, QRIS, langkah pembayaran, dan cek status pesanan." crumbs={[['Pembayaran']]} />
    <section className="band sec-l" style={{ paddingTop: 32 }}><div className="w">
      {sp.pesanan && !order ? <p className="alert" role="alert">Pesanan tidak ditemukan. Pastikan Anda membuka tautan lengkap dari halaman checkout, atau cek status di bawah.</p> : null}
      {order ? (
        <div className="op">
          <div className="sh" style={{ marginBottom: 12 }}>
            <div><span className="note">Nomor pesanan, simpan untuk cek status</span><h2>{order.code}</h2></div>
            <span className="tag">{order.status}</span>
          </div>
          <div className="two">
            <div>
              {order.items.map((it, i) => <div className="ln" key={i}><span>{it.name}{it.size ? ` (${it.size})` : ''} × {it.qty}</span><b>{rp(it.price * it.qty)}</b></div>)}
              <hr className="rule" style={{ margin: '8px 0' }} />
              <div className="ln"><span>Total produk</span><b>{rp(order.subtotal)}</b></div>
              <div className="ln"><span>Ongkos kirim ({order.shipping_method})</span>{order.shipping_cost != null ? <b>{rp(order.shipping_cost)}</b> : <span className="note">Menunggu konfirmasi admin</span>}</div>
              {order.shipping_cost != null ? <div className="ln" style={{ fontSize: 18 }}><span>Total bayar</span><b>{rp(order.subtotal + order.shipping_cost)}</b></div> : null}
              {order.tracking_number ? <div className="ln"><span>Nomor resi</span><b>{order.tracking_number}</b></div> : null}
              <p className="note" style={{ marginTop: 10 }}>Dikirim ke: {order.customer_name}, {order.address}, {order.city}, {order.province} {order.postal_code}</p>
            </div>
            <div>
              <h3 style={{ marginBottom: 10 }}>Bayar dengan {order.payment_method}</h3>
              {order.payment_method === 'QRIS' ? <Qris s={s} /> : <Banks s={s} />}
              {['Menunggu pembayaran', 'Menunggu verifikasi'].includes(order.status) ? <ProofForm code={order.code} token={sp.t!} done={order.has_proof} /> : null}
              {wa ? <p style={{ marginTop: 16 }}><a className="btn" href={wa} target="_blank" rel="noopener noreferrer">Konfirmasi lewat WhatsApp</a></p> : <p className="note" style={{ marginTop: 16 }}>Nomor WhatsApp toko belum diatur admin.</p>}
            </div>
          </div>
        </div>
      ) : null}

      <div className="two">
        <div className="box" data-reveal>
          <h2 style={{ marginBottom: 14, fontSize: 26 }}>Cara bayar</h2>
          <ol className="steps">
            <li>Selesaikan checkout dan simpan nomor pesanan.</li>
            <li>Tunggu konfirmasi ongkos kirim dari admin lewat WhatsApp.</li>
            <li>Bayar total lewat transfer bank atau QRIS.</li>
            <li>Unggah bukti bayar di halaman pesanan atau kirim lewat WhatsApp.</li>
            <li>Pesanan dikemas dan dikirim setelah pembayaran terverifikasi.</li>
          </ol>
        </div>
        <div style={{ display: 'grid', gap: 28 }}>
          <div className="box" data-reveal>
            <h2 style={{ marginBottom: 6, fontSize: 26 }}>Rekening toko</h2>
            <Banks s={s} />
            <h3 style={{ margin: '24px 0 10px' }}>QRIS</h3>
            <Qris s={s} />
          </div>
          <div className="box" data-reveal style={{ marginTop: 0 }}><StatusForm /></div>
        </div>
      </div>
    </div></section>
    </>
  )
}
