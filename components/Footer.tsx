import Link from 'next/link'
import { getPosts } from '@/lib/data'
import type { Settings } from '@/lib/types'
import { SubscribeForm } from './Forms'

export async function Footer({ s }: { s: Settings }) {
  const { data: posts } = await getPosts(3)
  return (
    <footer className="foot">
      <div className="w"><p className="fbrand" aria-hidden="true" data-reveal>{s.name}</p></div>
      <div className="w fg">
        <div>
          <h3>Toko kami</h3>
          {s.address ? <p style={{ whiteSpace: 'pre-line' }}>{s.address}</p> : <p className="note">Alamat belum diatur.</p>}
          {s.company ? <p>{s.company}</p> : null}
          {s.whatsapp ? <p>WhatsApp: {s.whatsapp}</p> : null}
        </div>
        <div>
          <h3>Informasi</h3>
          <ul>
            <li><Link href="/tentang-kami">Tentang kami</Link></li>
            <li><Link href="/#faq">FAQ</Link></li>
            <li><Link href="/pembayaran">Pembayaran</Link></li>
            <li><Link href="/syarat-ketentuan">Syarat dan ketentuan</Link></li>
            <li><Link href="/hubungi-kami">Hubungi kami</Link></li>
          </ul>
        </div>
        <div>
          <h3>Blog terbaru</h3>
          <ul>{posts.length ? posts.map((p) => <li key={p.id}><Link href={`/blog/${p.slug}`}>{p.title}</Link></li>) : <li className="note">Belum ada artikel.</li>}</ul>
          <SubscribeForm />
          {s.instagram ? <p style={{ marginTop: 14 }}><a href={s.instagram} target="_blank" rel="noopener noreferrer">Instagram</a></p> : null}
        </div>
      </div>
      <div className="w fb">© {new Date().getFullYear()} {s.name}, Indonesia</div>
    </footer>
  )
}
