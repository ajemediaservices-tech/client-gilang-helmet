import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Markdown } from '@/components/Markdown'
import { ProductGrid } from '@/components/ProductCard'
import { getPost, getProducts, getSettings } from '@/lib/data'
import { fdate, readingMinutes, siteUrl } from '@/lib/format'

export const revalidate = 60
type Params = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { data: p } = await getPost((await params).slug)
  if (!p) return { title: 'Artikel tidak ditemukan' }
  return {
    title: p.title,
    description: p.meta_description,
    alternates: { canonical: `/blog/${p.slug}` },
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
    mainEntityOfPage: `${siteUrl()}/blog/${p.slug}`, author: { '@type': 'Organization', name: s.name }, publisher: { '@type': 'Organization', name: s.name },
  }
  return (
    <>
      <article className="w band">
        <p className="crumb"><Link href="/">Beranda</Link> / <Link href="/blog">Blog</Link></p>
        <header style={{ maxWidth: '70ch' }}>
          <h1>{p.title}</h1>
          <p className="note" style={{ marginTop: 14 }}><time dateTime={p.published_at}>{fdate(p.published_at)}</time> · {readingMinutes(p.body)} menit baca</p>
          {p.excerpt ? <p style={{ fontSize: 19 }}>{p.excerpt}</p> : null}
        </header>
        {p.cover_url ? <div style={{ position: 'relative', aspectRatio: '2/1', margin: '12px 0 28px' }}><Image src={p.cover_url} alt="" fill sizes="100vw" style={{ objectFit: 'cover' }} priority /></div> : null}
        <div className="prose"><Markdown text={p.body} /></div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
      </article>
      {rel.data.length ? <section className="w band"><h2 style={{ marginBottom: 22 }}>Produk yang mungkin Anda cari</h2><ProductGrid items={rel.data} /></section> : null}
    </>
  )
}
