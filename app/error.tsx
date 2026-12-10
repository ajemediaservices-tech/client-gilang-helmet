'use client'

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <section className="w band"><div className="empty"><h3>Terjadi kesalahan</h3><p>Halaman gagal dimuat. Coba lagi sebentar.</p><button className="btn" type="button" onClick={reset}>Coba lagi</button></div></section>
}
