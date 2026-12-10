import type { Metadata } from 'next'
import Link from 'next/link'
import { BigHelmet } from '@/components/Art'
import { getSettings } from '@/lib/data'

export const revalidate = 60
export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  return { title: 'Tentang kami', description: s.about.split('\n')[0]?.slice(0, 155) || `Tentang ${s.name}.` }
}

export default async function About() {
  const s = await getSettings()
  const paras = s.about.split(/\n\s*\n/).filter(Boolean)
  return (
    <section className="w band">
      <h1>Tentang kami</h1>
      <div className="two" style={{ marginTop: 28, alignItems: 'start' }}>
        <div className="prose">
          {paras.length ? paras.map((p, i) => <p key={i} style={{ fontSize: 18 }}>{p}</p>) : <p className="note">Cerita toko belum diisi. Admin dapat menulisnya di Pengaturan toko.</p>}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 20 }}><Link className="btn" href="/produk">Lihat katalog</Link><Link className="btn g" href="/hubungi-kami">Hubungi kami</Link></div>
        </div>
        <div className="abk"><BigHelmet className="" /><p className="d" style={{ fontSize: 30, marginTop: 16 }}>{s.name}</p>{s.company ? <p>{s.company}</p> : null}<p style={{ whiteSpace: 'pre-line', color: '#d9d9d6' }}>{s.address}</p></div>
      </div>
    </section>
  )
}
