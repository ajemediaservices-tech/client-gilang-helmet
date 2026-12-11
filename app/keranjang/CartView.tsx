'use client'
import Link from 'next/link'
import { useCart } from '@/components/Cart'
import { ProductImage } from '@/components/ProductImage'
import { rp } from '@/lib/format'

export function CartView() {
  const { lines, ready, subtotal, note, setNote, setQty, remove } = useCart()
  if (!ready) return <p className="note">Memuat keranjang...</p>
  if (!lines.length) return (
    <div className="empty"><h3>Keranjang masih kosong</h3><p>Pilih helm dari katalog, lalu kembali ke sini untuk checkout.</p><Link className="btn" href="/produk">Lihat katalog helm</Link></div>
  )
  return (
    <>
      <div className="sh"><span className="note">{lines.length} jenis helm</span><Link className="link" href="/produk"><span aria-hidden="true">&#8592;</span> Lanjut belanja</Link></div>
      <div className="ct hd"><span>Produk</span><span>Jumlah</span><span className="tot">Total</span></div>
      {lines.map((l, i) => (
        <div className="ct" key={l.productId + l.size}>
          <div className="ci">
            <div className="th"><ProductImage p={{ name: l.name, image_url: l.image, category: l.category }} sizes="96px" /></div>
            <div><Link href={`/produk/${l.slug}`}>{l.name}</Link><div className="note">{rp(l.price)}</div>{l.size ? <div className="note">Ukuran: {l.size}</div> : null}</div>
          </div>
          <div className="qr">
            <div className="qty">
              <button type="button" aria-label={`Kurangi ${l.name}`} disabled={l.qty <= 1} onClick={() => setQty(i, l.qty - 1)}>&#8722;</button>
              <span aria-live="polite">{l.qty}</span>
              <button type="button" aria-label={`Tambah ${l.name}`} disabled={l.qty >= l.stock} onClick={() => setQty(i, l.qty + 1)}>+</button>
            </div>
            <button className="ib" type="button" aria-label={`Hapus ${l.name}`} onClick={() => remove(i)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" /></svg>
            </button>
          </div>
          <div className="tot">{rp(l.price * l.qty)}</div>
        </div>
      ))}
      <div className="cb">
        <div><label htmlFor="cn">Catatan pesanan</label><textarea id="cn" value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} placeholder="Tulis catatan untuk penjual (opsional)" /></div>
        <div className="r">
          <p style={{ fontSize: 18 }}><span className="note">Estimasi total</span> <b style={{ whiteSpace: 'nowrap' }}>{rp(subtotal)} IDR</b></p>
          <p className="note">Ongkos kirim dihitung admin dan dikabarkan lewat WhatsApp.</p>
          <Link className="btn" href="/checkout" style={{ minWidth: 'min(320px,100%)' }}>Checkout <span className="arr" aria-hidden="true">&#8594;</span></Link>
        </div>
      </div>
    </>
  )
}
