'use client'
import { useRouter } from 'next/navigation'
import { checkStatus, sendMessage, subscribe, uploadProof } from '@/app/actions'
import { ActionForm } from './ActionForm'
import { SubmitButton } from './SubmitButton'

export function SubscribeForm() {
  return (
    <ActionForm action={subscribe} resetOnSuccess style={{ marginTop: 14 }}>
      <div className="fo">
        <label htmlFor="sube" className="sr">Email untuk kabar artikel baru</label>
        <input id="sube" name="email" type="email" required placeholder="Email untuk kabar artikel baru" autoComplete="email" />
        <SubmitButton className="" aria-label="Daftar" pending="...">&#8594;</SubmitButton>
      </div>
    </ActionForm>
  )
}

export function StatusForm() {
  return (
    <ActionForm action={checkStatus} style={{ marginTop: 28 }}>
      <h3 style={{ marginBottom: 12 }}>Cek status pesanan</h3>
      <div className="g2">
        <div className="f"><label htmlFor="sc">Nomor pesanan</label><input id="sc" name="code" required placeholder="INV20261210-AB12CD" /></div>
        <div className="f"><label htmlFor="sw">Nomor WhatsApp pemesan</label><input id="sw" name="whatsapp" type="tel" required inputMode="tel" /></div>
      </div>
      <SubmitButton pending="Mengecek...">Cek status</SubmitButton>
    </ActionForm>
  )
}

export function ProofForm({ code, token, done }: { code: string; token: string; done: boolean }) {
  const router = useRouter()
  return (
    <ActionForm action={uploadProof} resetOnSuccess onDone={() => router.refresh()} style={{ marginTop: 18 }}>
      <input type="hidden" name="code" value={code} /><input type="hidden" name="token" value={token} />
      <div className="f">
        <label htmlFor="proof">{done ? 'Ganti bukti pembayaran' : 'Unggah bukti pembayaran'}</label>
        <input id="proof" name="file" type="file" accept="image/jpeg,image/png,image/webp" required />
        <p className="hint">{done ? 'Bukti sudah diterima. Unggah lagi hanya jika salah foto.' : 'Foto struk transfer atau tangkapan layar, maksimal 5 MB.'}</p>
      </div>
      <SubmitButton className="btn g" pending="Mengunggah...">Kirim bukti</SubmitButton>
    </ActionForm>
  )
}

export function ContactForm() {
  return (
    <ActionForm action={sendMessage} resetOnSuccess>
      {(st) => (
        <>
          <div className="g2">
            <div className="f"><label htmlFor="cn">Nama</label><input id="cn" name="name" required autoComplete="name" maxLength={120} /></div>
            <div className="f"><label htmlFor="cw">Nomor WhatsApp (opsional)</label><input id="cw" name="whatsapp" type="tel" inputMode="tel" maxLength={20} /></div>
          </div>
          <div className="f"><label htmlFor="ct">Topik</label>
            <select id="ct" name="topic">{['Pertanyaan produk', 'Ukuran helm', 'Status pesanan', 'Penukaran atau retur', 'Lainnya'].map((t) => <option key={t}>{t}</option>)}</select></div>
          <div className="f"><label htmlFor="cm">Pesan</label><textarea id="cm" name="body" required maxLength={3000} /></div>
          <SubmitButton pending="Mengirim...">Kirim pesan</SubmitButton>
          {st.data?.wa ? <p style={{ marginTop: 12 }}><a className="btn g" href={st.data.wa} target="_blank" rel="noopener noreferrer">Lanjutkan di WhatsApp</a></p> : null}
        </>
      )}
    </ActionForm>
  )
}
