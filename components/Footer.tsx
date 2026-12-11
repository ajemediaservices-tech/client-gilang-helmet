import Link from 'next/link'
import { getPosts } from '@/lib/data'
import { waLink } from '@/lib/format'
import type { Settings } from '@/lib/types'
import { SubscribeForm } from './Forms'

export async function Footer({ s }: { s: Settings }) {
  const { data: posts } = await getPosts(3)
  const wa = s.whatsapp ? waLink(s.whatsapp, `Halo ${s.name}, saya ingin bertanya.`) : ''
  return (
    <footer className="foot sec-d">
      <div className="w ft">
        <div className="brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.logo_url || '/logo-scallop-helmet.png'} alt="" width={96} height={85} />
          <div><b>{s.name}</b><p>Toko helm online. Pembayaran transfer bank atau QRIS, pesanan dikonfirmasi lewat WhatsApp.</p></div>
        </div>
        <div className="nl"><SubscribeForm /></div>
      </div>
      <div className="w fg">
        <div><h3>Belanja</h3><ul>
          <li><Link href="/produk">Katalog helm</Link></li>
          <li><Link href="/keranjang">Keranjang</Link></li>
          <li><Link href="/pembayaran">Pembayaran dan cek pesanan</Link></li>
        </ul></div>
        <div><h3>Informasi</h3><ul>
          <li><Link href="/tentang-kami">Tentang kami</Link></li>
          <li><Link href="/#faq">FAQ</Link></li>
          <li><Link href="/syarat-ketentuan">Syarat dan ketentuan</Link></li>
          <li><Link href="/hubungi-kami">Hubungi kami</Link></li>
        </ul></div>
        <div><h3>Artikel terbaru</h3><ul>
          {posts.length ? posts.map((p) => <li key={p.id}><Link href={`/artikel/${p.slug}`}>{p.title}</Link></li>) : <li><span className="note">Belum ada artikel.</span></li>}
        </ul></div>
        <div><h3>Kontak</h3><ul>
          {wa ? <li><a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp {s.whatsapp}</a></li> : null}
          {s.email ? <li><a href={`mailto:${s.email}`}>{s.email}</a></li> : null}
          {s.instagram ? <li><a href={s.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></li> : null}
          {s.address ? <li><span style={{ whiteSpace: 'pre-line' }}>{s.address}</span></li> : null}
          {!wa && !s.email && !s.address ? <li><span className="note">Kontak belum diatur.</span></li> : null}
        </ul></div>
      </div>
      <div className="w fb">
        <span>© {new Date().getFullYear()} {s.name}{s.company ? `, ${s.company}` : ''}. Indonesia.</span>
        <span className="pay" aria-label="Metode pembayaran"><span>Transfer bank</span><span>QRIS</span></span>
      </div>
    </footer>
  )
}
