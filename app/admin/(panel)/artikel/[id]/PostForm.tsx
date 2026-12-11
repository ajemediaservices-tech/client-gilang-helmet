'use client'
import Link from 'next/link'
import { useState } from 'react'
import { ActionForm } from '@/components/ActionForm'
import { SubmitButton } from '@/components/SubmitButton'
import { slugify } from '@/lib/format'
import type { Post } from '@/lib/types'
import { savePost } from '../../../actions'

export function PostForm({ p, storeName }: { p: Partial<Post>; storeName: string }) {
  const [title, setTitle] = useState(p.title ?? '')
  const [slug, setSlug] = useState(p.slug ?? '')
  const [meta, setMeta] = useState(p.meta_description ?? '')
  const shownSlug = slug || slugify(title)
  return (
    <ActionForm action={savePost} style={{ maxWidth: 820 }}>
      {p.id ? <input type="hidden" name="id" value={p.id} /> : null}
      <div className="f"><label htmlFor="at">Judul</label><input id="at" name="title" required value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} /></div>
      <div className="g2">
        <div className="f"><label htmlFor="as">Slug URL</label><input id="as" name="slug" value={slug} onChange={(e) => setSlug(e.target.value)} pattern="[a-z0-9\-]*" placeholder={slugify(title)} /><p className="hint">Kosongkan agar dibuat dari judul. Hindari mengganti slug artikel yang sudah terindeks.</p></div>
        <div className="f"><label htmlFor="ad">Tanggal terbit</label><input id="ad" name="published_at" type="date" required defaultValue={p.published_at} /><p className="hint">Tanggal di masa depan = terjadwal.</p></div>
      </div>
      <div className="f"><label htmlFor="am">Meta description</label><textarea id="am" name="meta_description" required maxLength={170} value={meta} onChange={(e) => setMeta(e.target.value)} style={{ minHeight: 70 }} />
        <p className="hint" aria-live="polite">{meta.length} karakter. Idealnya 120 sampai 160.</p></div>
      <div className="f"><span className="note">Pratinjau hasil pencarian</span>
        <div className="serp"><div className="note">/artikel/{shownSlug || 'slug-artikel'}</div><div style={{ fontSize: 18, fontWeight: 600 }}>{title || 'Judul artikel'}{storeName ? ` | ${storeName}` : ''}</div><div className="note" style={{ fontSize: 14 }}>{meta.slice(0, 160) || 'Meta description'}</div></div></div>
      <div className="f"><label htmlFor="ae">Ringkasan</label><textarea id="ae" name="excerpt" defaultValue={p.excerpt} style={{ minHeight: 70 }} maxLength={300} /><p className="hint">Tampil di daftar blog dan di bawah judul artikel.</p></div>
      <div className="f"><label htmlFor="ab">Isi artikel</label><textarea id="ab" name="body" required defaultValue={p.body} style={{ minHeight: 320 }} />
        <p className="hint">Baris kosong memisahkan paragraf. Awali baris dengan &quot;## &quot; untuk subjudul, &quot;- &quot; untuk daftar. Tautan: [teks](/produk/slug-produk). Tebal: **teks**.</p></div>
      <div className="f"><label htmlFor="ac">Gambar sampul</label><input id="ac" name="cover" type="file" accept="image/jpeg,image/png,image/webp" /><p className="hint">Rasio 2:1, juga dipakai sebagai gambar saat dibagikan di media sosial.</p>
        {p.cover_url ? <label className="check" style={{ marginTop: 8 }}><input type="checkbox" name="remove_image" /> Hapus sampul saat ini</label> : null}</div>
      <label className="check f"><input type="checkbox" name="published" defaultChecked={p.published} /> Terbitkan (hapus centang untuk simpan sebagai draf)</label>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}><SubmitButton pending="Menyimpan...">Simpan artikel</SubmitButton><Link className="btn g" href="/admin/artikel">Batal</Link></div>
    </ActionForm>
  )
}
