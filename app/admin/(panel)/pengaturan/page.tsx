import Image from 'next/image'
import { ActionForm } from '@/components/ActionForm'
import { DeleteForm } from '@/components/DeleteForm'
import { SubmitButton } from '@/components/SubmitButton'
import { requireAdmin } from '@/lib/auth'
import type { Bank, Settings } from '@/lib/types'
import { deleteSubscriber, saveSettings } from '../../actions'

export default async function AdminSettings() {
  const sb = await requireAdmin()
  const [{ data }, { data: subs }] = await Promise.all([
    sb.from('settings').select('*').eq('id', 1).maybeSingle(),
    sb.from('subscribers').select('email,created_at').order('created_at', { ascending: false }),
  ])
  const s = (data ?? {}) as Partial<Settings>
  const banks = ((s.banks ?? []) as Bank[]).map((b) => `${b.bank} | ${b.number} | ${b.holder}`).join('\n')
  const f = (id: keyof Settings, label: string, type = 'text', hint = '') => (
    <div className="f"><label htmlFor={id}>{label}</label><input id={id} name={id} type={type} defaultValue={String(s[id] ?? '')} />{hint ? <p className="hint">{hint}</p> : null}</div>
  )
  return (
    <>
      {!data ? <p className="alert">Baris pengaturan belum ada. Jalankan supabase/seed.sql.</p> : null}
      <ActionForm action={saveSettings} style={{ maxWidth: 760 }}>
        <div className="g2">{f('name', 'Nama toko')}{f('company', 'Nama perusahaan')}{f('whatsapp', 'Nomor WhatsApp', 'tel', 'Contoh 081234567890')}{f('email', 'Email', 'email')}{f('instagram', 'Tautan Instagram', 'url', 'Contoh https://instagram.com/namatoko')}</div>
        <div className="f"><label htmlFor="address">Alamat</label><textarea id="address" name="address" defaultValue={s.address} style={{ minHeight: 70 }} /></div>
        <div className="f"><label htmlFor="banks">Rekening bank</label><textarea id="banks" name="banks" defaultValue={banks} style={{ minHeight: 80 }} placeholder="BCA | 1234567890 | Nama Pemilik" /><p className="hint">Satu rekening per baris, format: Bank | Nomor | Atas nama</p></div>
        <div className="f"><label htmlFor="about">Isi halaman Tentang kami</label><textarea id="about" name="about" defaultValue={s.about} style={{ minHeight: 160 }} /><p className="hint">Pisahkan paragraf dengan baris kosong.</p></div>
        <div className="g2">
          <div className="f"><label htmlFor="logo">Logo</label><input id="logo" name="logo" type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" />
            {s.logo_url ? <><Image src={s.logo_url} alt="Logo saat ini" width={120} height={40} style={{ height: 40, width: 'auto', marginTop: 8 }} /><label className="check"><input type="checkbox" name="remove_logo" /> Hapus logo</label></> : <p className="hint">Tanpa logo, nama toko tampil sebagai teks.</p>}</div>
          <div className="f"><label htmlFor="qris">Gambar QRIS</label><input id="qris" name="qris" type="file" accept="image/png,image/jpeg,image/webp" />
            {s.qris_url ? <><Image src={s.qris_url} alt="QRIS saat ini" width={120} height={120} style={{ marginTop: 8, height: 'auto' }} /><label className="check"><input type="checkbox" name="remove_qris" /> Hapus QRIS</label></> : null}</div>
        </div>
        <div className="f"><label htmlFor="np">Password admin baru</label><input id="np" name="new_password" type="password" autoComplete="new-password" minLength={8} /><p className="hint">Kosongkan jika tidak ingin mengganti. Minimal 8 karakter.</p></div>
        <SubmitButton pending="Menyimpan...">Simpan pengaturan</SubmitButton>
      </ActionForm>
      <hr className="rule" style={{ margin: '36px 0 20px' }} />
      <h2 style={{ fontSize: 24, marginBottom: 12 }}>Pelanggan blog ({subs?.length ?? 0})</h2>
      {subs?.length ? <table className="stack"><thead><tr><th>Email</th><th><span className="sr">Aksi</span></th></tr></thead><tbody>{subs.map((x) => (
        <tr key={x.email}><td data-l="Email">{x.email}</td><td><div className="acts"><DeleteForm action={deleteSubscriber} name="email" value={x.email} what={x.email} /></div></td></tr>
      ))}</tbody></table> : <p className="note">Belum ada email yang mendaftar.</p>}
    </>
  )
}
