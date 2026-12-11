'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'
import { createOrder, type ActionState } from '@/app/actions'
import { ActionForm } from '@/components/ActionForm'
import { useCart } from '@/components/Cart'
import { SubmitButton } from '@/components/SubmitButton'
import { rp } from '@/lib/format'
import { SHIPPING } from '@/lib/types'

const PAY = [['Transfer bank', 'Bayar ke rekening toko, lalu unggah bukti transfer.'], ['QRIS', 'Pindai kode QRIS dengan aplikasi bank atau dompet digital.']] as const

export function CheckoutForm() {
  const { lines, ready, subtotal, note, clear } = useCart()
  const router = useRouter()
  const [placed, setPlaced] = useState(false)
  const onDone = useCallback((st: ActionState) => {
    if (!st.data) return
    setPlaced(true); clear(); router.replace(`/pembayaran?pesanan=${st.data.code}&t=${st.data.token}`)
  }, [clear, router])

  if (!ready) return <p className="note">Memuat keranjang...</p>
  if (placed) return <p className="note">Pesanan dibuat. Membuka halaman pembayaran...</p>
  if (!lines.length) return <div className="empty"><h3>Belum ada produk untuk dibayar</h3><p>Keranjang kosong. Tambahkan helm terlebih dahulu.</p><Link className="btn" href="/produk">Lihat katalog helm</Link></div>
  const items = JSON.stringify(lines.map((l) => ({ product_id: l.productId, size: l.size, qty: l.qty })))
  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, req = true) => (
    <div className="f"><label htmlFor={name}>{label}{req ? '' : ' (opsional)'}</label><input id={name} name={name} required={req} {...props} /></div>
  )
  return (
    <ActionForm action={createOrder} onDone={onDone} className="co" hideMsg>{(st) => (<>
      <input type="hidden" name="items" value={items} /><input type="hidden" name="note" value={note} />
      <div>
        <fieldset><legend>Kontak</legend>
          <div className="g2">{field('name', 'Nama lengkap', { autoComplete: 'name', maxLength: 120 })}{field('whatsapp', 'Nomor WhatsApp', { type: 'tel', inputMode: 'tel', autoComplete: 'tel', pattern: '[0-9+ \\-]{9,20}' })}</div>
          {field('email', 'Email', { type: 'email', autoComplete: 'email' }, false)}
        </fieldset>
        <fieldset><legend>Alamat pengiriman</legend>
          <div className="f"><label htmlFor="address">Alamat lengkap</label><textarea id="address" name="address" required autoComplete="street-address" maxLength={500} style={{ minHeight: 80 }} /></div>
          <div className="g2">{field('city', 'Kota atau kabupaten', { autoComplete: 'address-level2' })}{field('province', 'Provinsi', { autoComplete: 'address-level1' })}</div>
          {field('postal_code', 'Kode pos', { inputMode: 'numeric', pattern: '[0-9]{5}', autoComplete: 'postal-code', title: '5 angka' })}
        </fieldset>
        <fieldset><legend>Pengiriman</legend>
          {SHIPPING.map((t, i) => <label className="opt" key={t}><input type="radio" name="shipping_method" value={t} defaultChecked={i === 0} /> {t}</label>)}
        </fieldset>
        <fieldset><legend>Metode pembayaran</legend>
          {PAY.map(([t, d], i) => <label className="opt" key={t}><input type="radio" name="payment_method" value={t} defaultChecked={i === 0} /><span>{t}<br /><span className="note">{d}</span></span></label>)}
        </fieldset>
      </div>
      <aside className="sum" aria-label="Ringkasan pesanan">
        <h2 style={{ fontSize: 24, marginBottom: 14 }}>Ringkasan</h2>
        {lines.map((l) => <div className="ln" key={l.productId + l.size}><span>{l.name}{l.size ? ` (${l.size})` : ''} × {l.qty}</span><b>{rp(l.price * l.qty)}</b></div>)}
        <hr className="rule" style={{ margin: '10px 0' }} />
        <div className="ln"><span>Subtotal</span><b>{rp(subtotal)}</b></div>
        <div className="ln"><span>Ongkos kirim</span><span className="note">Dikonfirmasi admin</span></div>
        {note ? <p className="note" style={{ marginTop: 10 }}>Catatan: {note}</p> : null}
        {st.error ? <p className="alert" role="alert">{st.error}</p> : null}
        <SubmitButton className="btn wide" pending="Membuat pesanan..." style={{ marginTop: 18 }}>Buat pesanan dan lanjut bayar</SubmitButton>
        <p className="note" style={{ marginTop: 10 }}>Dengan membuat pesanan, Anda menyetujui <Link href="/syarat-ketentuan">Syarat dan ketentuan</Link>.</p>
      </aside>
    </>)}</ActionForm>
  )
}
