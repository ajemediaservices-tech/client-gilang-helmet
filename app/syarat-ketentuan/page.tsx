import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Syarat dan ketentuan', description: 'Ketentuan pemesanan, pembayaran, pengiriman, dan penukaran produk.' }

// Draf ketentuan: tinjau batas waktu dan kebijakan sebelum toko dibuka.
const T: [string, string][] = [
  ['Pemesanan', 'Pesanan dianggap masuk setelah checkout selesai dan nomor pesanan terbit. Admin dapat membatalkan pesanan jika stok ternyata habis, dan akan mengabarkan pembeli lewat WhatsApp.'],
  ['Harga dan pembayaran', 'Harga yang tertera dalam Rupiah dan belum termasuk ongkos kirim. Pembayaran dilakukan lewat transfer bank atau QRIS ke rekening resmi yang tercantum di halaman Pembayaran. Pesanan yang belum dibayar dalam 1 x 24 jam setelah ongkos kirim dikonfirmasi dapat dibatalkan.'],
  ['Pengiriman', 'Pesanan dikirim setelah pembayaran terverifikasi. Nomor resi dikirim lewat WhatsApp dan tampil di halaman pesanan. Keterlambatan dari pihak kurir berada di luar kendali toko, namun admin akan membantu melacak paket.'],
  ['Penukaran ukuran dan retur', 'Penukaran ukuran dapat diajukan paling lambat 7 hari setelah paket diterima, dengan syarat produk belum dipakai berkendara, label dan kemasan masih lengkap. Ongkos kirim penukaran ditanggung pembeli, kecuali kesalahan berasal dari toko.'],
  ['Produk cacat atau salah kirim', 'Rekam video saat membuka paket. Laporkan produk cacat atau salah kirim paling lambat 2 x 24 jam setelah paket diterima, disertai video tersebut.'],
  ['Data pembeli', 'Nama, nomor WhatsApp, dan alamat hanya dipakai untuk memproses dan mengirim pesanan, serta tidak dibagikan ke pihak lain di luar kurir.'],
  ['Perubahan ketentuan', 'Toko dapat memperbarui ketentuan ini. Ketentuan yang berlaku adalah versi yang tampil saat pesanan dibuat.'],
]

export default function Terms() {
  return (
    <section className="w band">
      <h1>Syarat dan ketentuan</h1>
      <div className="prose" style={{ marginTop: 20 }}>{T.map(([h, t], i) => <div key={h}><h2>{i + 1}. {h}</h2><p>{t}</p></div>)}</div>
    </section>
  )
}
