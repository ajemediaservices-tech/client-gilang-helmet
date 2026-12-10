import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { BigHelmet } from '@/components/Art'
import { getPosts } from '@/lib/data'
import { fdate } from '@/lib/format'

export const revalidate = 60
export const metadata: Metadata = { title: 'Blog', description: 'Artikel seputar helm: cara memilih ukuran, jenis helm, dan perawatan.', alternates: { canonical: '/blog' } }

const Cover = ({ url }: { url: string }) => <div className="cover">{url ? <Image src={url} alt="" fill sizes="(max-width:800px) 100vw, 50vw" /> : <BigHelmet className="" />}</div>

export default async function Blog() {
  const { data, error } = await getPosts()
  if (error) return <section className="w band"><h1>Blog</h1><div className="empty" style={{ marginTop: 24 }}><h3>Artikel gagal dimuat</h3><p>Coba muat ulang halaman.</p></div></section>
  if (!data.length) return <section className="w band"><h1>Blog</h1><div className="empty" style={{ marginTop: 24 }}><h3>Belum ada artikel</h3><p>Artikel pertama akan tampil di sini.</p></div></section>
  const [f, ...rest] = data
  return (
    <section className="w band">
      <h1 style={{ marginBottom: 28 }}>Blog</h1>
      <Link className="bf" data-reveal href={`/blog/${f.slug}`}><Cover url={f.cover_url} /><div><span className="note">{fdate(f.published_at)}</span><h2>{f.title}</h2><p>{f.excerpt}</p><span style={{ fontWeight: 600, textDecoration: 'underline' }}>Baca artikel</span></div></Link>
      {rest.length ? <div className="bl">{rest.map((p) => (
        <Link key={p.id} href={`/blog/${p.slug}`} data-reveal><Cover url={p.cover_url} /><h3>{p.title}</h3><span className="note">{fdate(p.published_at)}</span><p className="note">{p.excerpt}</p></Link>
      ))}</div> : null}
    </section>
  )
}
