import type { Metadata } from 'next'
import { ContactForm } from '@/components/Forms'
import { getSettings } from '@/lib/data'

export const revalidate = 60
export const metadata: Metadata = { title: 'Hubungi kami', description: 'Hubungi toko lewat WhatsApp atau formulir untuk pertanyaan produk, ukuran, dan pesanan.' }

export default async function Contact() {
  const s = await getSettings()
  return (
    <section className="w band">
      <h1>Hubungi kami</h1>
      <p style={{ maxWidth: '60ch', marginTop: 12 }}>Tanya ukuran, stok, atau status pesanan. Pesan dari formulir ini langsung masuk ke panel admin, dan bisa dilanjutkan di WhatsApp.</p>
      <div className="hk" style={{ marginTop: 32 }}>
        <div>
          <div className="ki"><span>WhatsApp</span><b>{s.whatsapp || 'Belum diatur'}</b></div>
          <div className="ki"><span>Email</span><b>{s.email ? <a href={`mailto:${s.email}`}>{s.email}</a> : 'Belum diatur'}</b></div>
          <div className="ki"><span>Alamat</span><b style={{ whiteSpace: 'pre-line', fontWeight: 500 }}>{s.address || 'Belum diatur'}</b></div>
          {s.instagram ? <div className="ki"><span>Instagram</span><b><a href={s.instagram} target="_blank" rel="noopener noreferrer">{s.instagram.replace(/^https?:\/\/(www\.)?/, '')}</a></b></div> : null}
        </div>
        <ContactForm />
      </div>
    </section>
  )
}
