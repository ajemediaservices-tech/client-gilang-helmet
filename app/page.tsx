import Link from 'next/link'
import { ArticleCard } from '@/components/ArticleCard'
import { HeroSlider } from '@/components/HeroSlider'
import { ProductCard } from '@/components/ProductCard'
import { ProductRail } from '@/components/ProductRail'
import { getBanners, getPosts, getProducts } from '@/lib/data'

export const revalidate = 60

// Draf jawaban: sesuaikan dengan kebijakan toko sebelum dibuka.
const FAQ: [string, React.ReactNode, string][] = [
  ['Bagaimana cara memilih ukuran helm yang pas?', <>Ukur lingkar kepala sekitar satu jari di atas alis memakai meteran jahit, lalu cocokkan dengan ukuran di halaman produk. Panduan lengkapnya ada di artikel <Link href="/artikel/cara-mengukur-kepala-untuk-ukuran-helm">cara mengukur kepala</Link>.</>, 'Ukur lingkar kepala sekitar satu jari di atas alis memakai meteran jahit, lalu cocokkan dengan ukuran di halaman produk.'],
  ['Apakah helm yang dijual sudah berlabel SNI?', 'Status SNI dan nomornya dicantumkan di deskripsi tiap helm. Jika belum tertulis, tanyakan ke admin sebelum memesan.', 'Status SNI dan nomornya dicantumkan di deskripsi tiap helm.'],
  ['Metode pembayaran apa yang tersedia?', <>Transfer bank dan QRIS. Nomor rekening dan kode QRIS tampil di halaman <Link href="/pembayaran">Pembayaran</Link> setelah pesanan dibuat.</>, 'Transfer bank dan QRIS.'],
  ['Berapa ongkos kirimnya?', 'Ongkos kirim dihitung admin sesuai alamat dan kurir yang dipilih, lalu dikabarkan lewat WhatsApp sebelum Anda membayar.', 'Ongkos kirim dihitung admin sesuai alamat dan kurir, lalu dikabarkan lewat WhatsApp.'],
  ['Bisakah tukar ukuran jika tidak pas?', <>Bisa, selama helm belum dipakai di jalan, label masih terpasang, dan pengajuan dilakukan dalam batas waktu di <Link href="/syarat-ketentuan">Syarat dan ketentuan</Link>.</>, 'Bisa, selama helm belum dipakai dan label masih terpasang.'],
]

// Hal yang memang berlaku di toko ini (lihat FAQ dan Syarat dan ketentuan).
const PROMISES = ['Bayar lewat transfer bank atau QRIS', 'Ongkir dikonfirmasi admin sebelum bayar', 'Pesanan dikabarkan lewat WhatsApp', 'Helm dikemas kardus dengan pelindung', 'Bisa tukar ukuran sesuai ketentuan']

export default async function Home() {
  const [banners, products, posts] = await Promise.all([getBanners(), getProducts({ featuredFirst: true, limit: 12 }), getPosts(3)])
  const month = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric', timeZone: 'Asia/Jakarta' })
  const heroProducts = products.data.filter((p) => p.stock > 0).slice(0, 3)
  const faqLd = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, , plain]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: plain } })) }
  const line = PROMISES.map((t) => <span key={t}>{t}</span>)
  return (
    <>
      <HeroSlider banners={banners} products={heroProducts} />

      <div className="mq sec-d" aria-label="Cara belanja di toko ini">
        <div className="tr">{line}</div><div className="tr" aria-hidden="true">{line}</div>
      </div>

      <section className="band sec-l" aria-labelledby="st">
        <div className="w">
          {products.error ? <div className="empty"><h3>Katalog gagal dimuat</h3><p>Coba muat ulang halaman sebentar lagi.</p></div>
            : products.data.length ? (
              <ProductRail label="Daftar helm terbaru" head={<div><span className="eyebrow">Katalog</span><h1 id="st" className="d" style={{ fontSize: 'clamp(28px,3.4vw,44px)' }}>Seri terbaru, {month}</h1><p>Geser untuk melihat helm yang sedang tersedia. Klik helm untuk memilih ukuran.</p></div>}>
                {products.data.map((p) => <ProductCard key={p.id} p={p} reveal={false} />)}
              </ProductRail>
            ) : <><h1 id="st" className="d" style={{ fontSize: 'clamp(28px,3.4vw,44px)', marginBottom: 24 }}>Seri terbaru</h1><div className="empty"><h3>Belum ada helm</h3><p>Helm yang ditambahkan di admin akan tampil di sini.</p></div></>}
          <p style={{ marginTop: 32 }}><Link className="btn" href="/produk">Lihat semua helm <span className="arr" aria-hidden="true">&#8594;</span></Link></p>
        </div>
      </section>

      <section className="band sec-d" id="faq" aria-labelledby="fqh">
        <div className="w faq">
          <div className="head" data-reveal>
            <span className="eyebrow">FAQ</span>
            <h2 id="fqh">Pertanyaan yang sering ditanyakan</h2>
            <p>Belum menemukan jawabannya? Tanyakan langsung ke admin.</p>
          </div>
          <div data-reveal>{FAQ.map(([q, a], k) => <details key={q} name="faq" open={k === 0}><summary>{q}</summary><div className="a">{a}</div></details>)}</div>
          <p className="more"><Link className="btn g" href="/hubungi-kami">Hubungi kami <span className="arr" aria-hidden="true">&#8594;</span></Link></p>
          <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, '\\u003c') }} />
        </div>
      </section>

      <section className="band sec-l" aria-labelledby="bh">
        <div className="w">
          <div className="st" data-reveal>
            <div><span className="eyebrow">Artikel</span><h2 id="bh">Panduan seputar helm</h2><p>Tips memilih ukuran, mengenal jenis helm, dan merawatnya.</p></div>
            <Link className="link" href="/artikel">Semua artikel <span className="arr" aria-hidden="true">&#8594;</span></Link>
          </div>
          {posts.data.length ? <div className="pl">{posts.data.map((p) => <ArticleCard key={p.id} p={p} />)}</div>
            : <div className="empty"><h3>Belum ada artikel</h3><p>Artikel yang ditulis di admin akan tampil di sini.</p></div>}
        </div>
      </section>
    </>
  )
}
