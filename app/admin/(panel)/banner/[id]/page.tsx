import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ActionForm } from '@/components/ActionForm'
import { SubmitButton } from '@/components/SubmitButton'
import { requireAdmin } from '@/lib/auth'
import type { Banner } from '@/lib/types'
import { saveBanner } from '../../../actions'
import { MobileBannerEditor } from './MobileBannerEditor'

export default async function EditBanner({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sb = await requireAdmin()
  let b: Partial<Banner> = { active: true, sort: 0, cta_link: '/produk' }
  if (id !== 'baru') {
    const { data } = await sb.from('banners').select('*').eq('id', id).maybeSingle()
    if (!data) notFound()
    b = data as Banner
  }
  const { data: prods } = await sb.from('products').select('slug,name').order('name')
  const links: [string, string][] = [['/produk', 'Katalog helm'], ['/artikel', 'Artikel'], ...(prods ?? []).map((p) => [`/produk/${p.slug}`, `Produk: ${p.name}`] as [string, string])]
  return (
    <>
      <p className="crumb"><Link href="/admin/banner">Banner marketing</Link> / {id === 'baru' ? 'Tambah' : 'Ubah'}</p>
      <h2 style={{ marginBottom: 20 }}>{id === 'baru' ? 'Tambah banner' : b.title}</h2>
      <ActionForm action={saveBanner} style={{ maxWidth: 760 }}>
        {b.id ? <input type="hidden" name="id" value={b.id} /> : null}
        <div className="f"><label htmlFor="bt">Judul</label><input id="bt" name="title" required defaultValue={b.title} maxLength={120} /></div>
        <div className="f"><label htmlFor="bs">Subjudul</label><input id="bs" name="subtitle" defaultValue={b.subtitle} maxLength={200} /></div>
        <div className="g2">
          <div className="f"><label htmlFor="bc">Teks tombol</label><input id="bc" name="cta_text" defaultValue={b.cta_text} placeholder="Lihat produk" /></div>
          <div className="f"><label htmlFor="bl">Tujuan tombol</label><select id="bl" name="cta_link" defaultValue={b.cta_link}><option value="">Tanpa tombol</option>{links.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></div>
          <div className="f"><label htmlFor="bo">Urutan</label><input id="bo" name="sort" type="number" defaultValue={b.sort} /></div>
        </div>
        <div className="f"><label htmlFor="bi">Desain gambar banner</label><input id="bi" name="image" type="file" accept="image/jpeg,image/png,image/webp" />
          <p className="hint">Rasio 16:7, disarankan 1600 × 700 piksel, supaya tampil utuh. Di desktop judul tampil di kiri bawah gambar; di ponsel judul pindah ke bawah gambar.</p>
          {b.image_url ? <><Image src={b.image_url} alt="Banner saat ini" width={320} height={140} style={{ objectFit: 'cover', marginTop: 8, display: 'block' }} /><label className="check" style={{ marginTop: 8 }}><input type="checkbox" name="remove_image" /> Hapus gambar saat ini</label></> : null}</div>
        <MobileBannerEditor fileInputId="bi" imageUrl={b.image_url ?? ''} title={b.title ?? ''}
          init={{ fit: b.mobile_fit === 'contain' ? 'contain' : 'cover', x: b.mobile_pos_x ?? 50, y: b.mobile_pos_y ?? 50, zoom: Number(b.mobile_zoom ?? 1) }} />
        <label className="check f"><input type="checkbox" name="active" defaultChecked={b.active} /> Aktif di beranda</label>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><SubmitButton pending="Menyimpan...">Simpan banner</SubmitButton><Link className="btn g" href="/admin/banner">Batal</Link></div>
      </ActionForm>
    </>
  )
}
