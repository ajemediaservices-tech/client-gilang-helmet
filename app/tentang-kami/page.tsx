import type { Metadata } from 'next'
import Link from 'next/link'
import { PageHead } from '@/components/PageHead'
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
    <>
      <PageHead title="Tentang kami" lead={`Kenali ${s.name} dan cara kami melayani pembeli helm.`} crumbs={[['Tentang kami']]} />
      <section className="band sec-l" style={{ paddingTop: 32 }}><div className="w hk" style={{ gridTemplateColumns: 'minmax(0,1.3fr) minmax(0,1fr)' }}>
        <div className="box prose" data-reveal style={{ maxWidth: 'none' }}>
          {paras.length ? paras.map((p, i) => <p key={i} style={{ fontSize: 18 }}>{p}</p>) : <p className="note">Cerita toko belum diisi. Admin dapat menulisnya di Pengaturan toko.</p>}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 24 }}><Link className="btn" href="/produk">Lihat katalog helm <span className="arr" aria-hidden="true">&#8594;</span></Link><Link className="btn g" href="/hubungi-kami">Hubungi kami</Link></div>
        </div>
        <div className="abk" data-reveal>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={s.logo_url || '/logo-scallop-helmet.png'} alt={s.name} width={220} height={194} />
          <p className="d" style={{ fontSize: 28, color: 'var(--cream)' }}>{s.name}</p>
          {s.company ? <p>{s.company}</p> : null}
          {s.address ? <p style={{ whiteSpace: 'pre-line' }}>{s.address}</p> : null}
        </div>
      </div></section>
    </>
  )
}
