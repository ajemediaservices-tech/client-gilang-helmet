import Link from 'next/link'

export default function NotFound() {
  return <section className="w band"><div className="empty"><h3>Halaman tidak ditemukan</h3><p>Tautan mungkin salah atau halaman sudah dihapus.</p><Link className="btn" href="/">Ke beranda</Link></div></section>
}
