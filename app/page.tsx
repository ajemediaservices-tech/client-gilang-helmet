import Link from 'next/link'
import { HeroSlider } from '@/components/HeroSlider'
import { ProductGrid } from '@/components/ProductCard'
import { getBanners, getPosts, getProducts } from '@/lib/data'
import { fdate } from '@/lib/format'
import { CATEGORIES } from '@/lib/types'

export const revalidate = 60

// Draf jawaban: sesuaikan dengan kebijakan toko sebelum dibuka.
const FAQ: [string, React.ReactNode][] = [
  ['Bagaimana cara memilih ukuran helm yang pas?', <>Ukur lingkar kepala sekitar satu jari di atas alis memakai meteran jahit, lalu cocokkan dengan ukuran di halaman produk. Panduan lengkapnya ada di artikel <Link href="/blog/cara-mengukur-kepala-untuk-ukuran-helm">cara mengukur kepala</Link>.</>],
  ['Apakah helm yang dijual sudah berlabel SNI?', 'Status SNI dan nomornya dicantumkan di deskripsi tiap produk helm. Jika belum tertulis, tanyakan ke admin sebelum memesan.'],
  ['Metode pembayaran apa yang tersedia?', <>Transfer bank dan QRIS. Nomor rekening dan kode QRIS tampil di halaman <Link href="/pembayaran">Pembayaran</Link> setelah pesanan dibuat.</>],
  ['Berapa ongkos kirimnya?', 'Ongkos kirim dihitung admin sesuai alamat dan kurir yang dipilih, lalu dikabarkan lewat WhatsApp sebelum Anda membayar.'],
  ['Bagaimana helm dikemas saat dikirim?', 'Helm dikemas dalam kardus dengan pelindung tambahan agar cangkang dan visor tidak tergores selama pengiriman.'],
  ['Bisakah tukar ukuran jika tidak pas?', <>Bisa, selama produk belum dipakai di jalan, label masih terpasang, dan pengajuan dilakukan dalam batas waktu di <Link href="/syarat-ketentuan">Syarat dan ketentuan</Link>.</>],
]

export default async function Home() {
  const [banners, products, posts] = await Promise.all([getBanners(), getProducts({ featuredFirst: true, limit: 8 }), getPosts(3)])
  const month = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.filter(([, a]) => typeof a === 'string').map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  return (
    <>
      <HeroSlider banners={banners} />
      <nav className="cats sec-d" aria-label="Kategori produk">
        {Object.entries(CATEGORIES).map(([k, v]) => <Link key={k} href={`/produk?kategori=${k}`}><span>{v}</span><small>Lihat</small></Link>)}
      </nav>
      <section className="band sec-l" aria-labelledby="st"><div className="w">
        <div className="st" data-reveal>
          <h1 id="st" className="d" style={{ fontSize: 'clamp(26px,3vw,36px)' }}>Seri terbaru, {month}</h1>
          <form className="srch" action="/produk" role="search">
            <label htmlFor="hq" className="sr">Cari produk</label>
            <input id="hq" name="q" type="search" placeholder="Cari produk" />
            <button type="submit" aria-label="Cari"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg></button>
          </form>
        </div>
        {products.error ? <div className="empty"><h3>Katalog gagal dimuat</h3><p>Coba muat ulang halaman sebentar lagi.</p></div>
          : products.data.length ? <ProductGrid items={products.data} />
          : <div className="empty"><h3>Belum ada produk</h3><p>Produk yang ditambahkan di admin akan tampil di sini.</p></div>}
        <p style={{ marginTop: 40 }}><Link className="btn g" href="/produk">Lihat semua produk</Link></p>
      </div></section>
      <section className="band sec-d" id="faq" aria-labelledby="fqh"><div className="w faq fq">
        <div data-reveal>
          <h2 id="fqh">Pertanyaan yang sering ditanyakan</h2>
          <p style={{ marginTop: 16 }}><Link href="/hubungi-kami">Pertanyaan lain? Hubungi kami</Link></p>
        </div>
        <div data-reveal>{FAQ.map(([q, a]) => <details key={q}><summary>{q}</summary><div className="a">{a}</div></details>)}</div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, '\\u003c') }} />
      </div></section>
      <section className="band sec-l" aria-labelledby="bh"><div className="w">
        <div className="st" data-reveal><h2 id="bh">Dari blog</h2><Link href="/blog">Semua artikel</Link></div>
        {posts.data.length ? (
          <div className="pl">{posts.data.map((p) => (
            <Link className="pc" data-reveal key={p.id} href={`/blog/${p.slug}`}><span className="note">{fdate(p.published_at)}</span><h3>{p.title}</h3><p className="note">{p.excerpt}</p></Link>
          ))}</div>
        ) : <div className="empty"><h3>Belum ada artikel</h3><p>Artikel yang ditulis di admin akan tampil di sini.</p></div>}
      </div></section>
    </>
  )
}
