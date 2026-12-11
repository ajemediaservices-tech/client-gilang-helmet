import type { Metadata } from 'next'
import { ContactForm } from '@/components/Forms'
import { getSettings } from '@/lib/data'
import { PageHead } from '@/components/PageHead'
import { waLink } from '@/lib/format'

export const revalidate = 60
export const metadata: Metadata = { title: 'Hubungi kami', description: 'Hubungi toko lewat WhatsApp atau formulir untuk pertanyaan produk, ukuran, dan pesanan.' }

export default async function Contact() {
  const s = await getSettings()
  const wa = s.whatsapp ? waLink(s.whatsapp, `Halo ${s.name}, saya ingin bertanya.`) : ''
  const I = {
    wa: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z" /></svg>,
    mail: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>,
    pin: <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></svg>,
    ig: <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /></svg>,
  }
  return (
    <>
      <PageHead title="Hubungi kami" lead="Tanya ukuran, stok, atau status pesanan. Pesan dari formulir masuk ke admin dan bisa dilanjutkan di WhatsApp." crumbs={[['Hubungi kami']]} />
      <section className="band sec-l" style={{ paddingTop: 32 }}><div className="w hk">
        <div className="kl" data-reveal>
          {wa ? <a className="ki" href={wa} target="_blank" rel="noopener noreferrer"><i>{I.wa}</i><div><span>WhatsApp</span><b>{s.whatsapp}</b></div></a> : <div className="ki"><i>{I.wa}</i><div><span>WhatsApp</span><b>Belum diatur</b></div></div>}
          {s.email ? <a className="ki" href={`mailto:${s.email}`}><i>{I.mail}</i><div><span>Email</span><b>{s.email}</b></div></a> : null}
          <div className="ki"><i>{I.pin}</i><div><span>Alamat</span><b style={{ whiteSpace: 'pre-line', fontWeight: 600, fontSize: 16 }}>{s.address || 'Belum diatur'}</b></div></div>
          {s.instagram ? <a className="ki" href={s.instagram} target="_blank" rel="noopener noreferrer"><i>{I.ig}</i><div><span>Instagram</span><b>{s.instagram.replace(/^https?:\/\/(www\.)?/, '')}</b></div></a> : null}
        </div>
        <div className="box" data-reveal><h2 style={{ fontSize: 26, marginBottom: 18 }}>Kirim pesan</h2><ContactForm /></div>
      </div></section>
    </>
  )
}
