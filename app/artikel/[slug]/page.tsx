import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Markdown } from '@/components/Markdown'
import { ProductGrid } from '@/components/ProductCard'
import { PageHead } from '@/components/PageHead'
import { getPost, getProducts, getSettings } from '@/lib/data'
import { createPublicClient } from '@/lib/supabase/server'
import { fdate, readingMinutes, siteUrl } from '@/lib/format'

export const revalidate = 60

// Halaman detail dibuat saat build untuk data yang sudah ada, lalu di-cache. Slug baru dibuat saat pertama dibuka.
export const dynamicParams = true
export async function generateStaticParams() {
  try {
    const { data } = await createPublicClient().from('posts').select('slug').limit(1000)
    return (data ?? []).map((x) => ({ slug: x.slug as string }))
  } catch {
    return []
  }
}
type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { data: p } = await getPost((await params).slug)
  if (!p) return { title: 'Artikel tidak ditemukan' }
  return {
    title: p.title,
    description: p.meta_description,
    alternates: { canonical: `/artikel/${p.slug}` },
    openGraph: { type: 'article', title: p.title, description: p.meta_description, publishedTime: p.published_at, modifiedTime: p.updated_at, images: p.cover_url ? [p.cover_url] : undefined },
  }
}

export default async function Article({ params }: { params: Params }) {
  const { slug } = await params
  const { data: p, error } = await getPost(slug)
  if (error) return <section className="w band"><div className="empty"><h3>Artikel gagal dimuat</h3></div></section>
  if (!p) notFound()
  const [s, rel] = await Promise.all([getSettings(), getProducts({ featuredFirst: true, limit: 4 })])
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: p.title, description: p.meta_description,
    datePublished: p.published_at, dateModified: p.updated_at, image: p.cover_url || undefined,
    mainEntityOfPage: `${siteUrl()}/artikel/${p.slug}`, author: { '@type': 'Organization', name: s.name }, publisher: { '@type': 'Organization', name: s.name },
  }
  return (
    <>
      <article>
        <PageHead title={p.title} lead={p.excerpt || undefined} crumbs={[['Artikel', '/artikel']]} />
        <div className="band sec-l"><div className="w">
          <p className="note" style={{ marginBottom: 24 }}><time dateTime={p.published_at}>{fdate(p.published_at)}</time> · {readingMinutes(p.body)} menit baca</p>
          {p.cover_url ? <div style={{ position: 'relative', aspectRatio: '2/1', margin: '0 0 32px', borderRadius: 20, overflow: 'hidden' }}><Image src={p.cover_url} alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} priority /></div> : null}
          <div className="prose" data-reveal><Markdown text={p.body} /></div>
          <p style={{ marginTop: 32 }}><Link className="btn g" href="/artikel"><span aria-hidden="true">&#8592;</span> Semua artikel</Link></p>
        </div></div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      </article>
      {rel.data.length ? <section className="band sec-d"><div className="w"><div className="st"><h2>Helm yang mungkin Anda cari</h2><Link className="link" href="/produk">Semua helm <span className="arr" aria-hidden="true">&#8594;</span></Link></div><ProductGrid items={rel.data} /></div></section> : null}
    </>
  )
}
