import type { Metadata } from 'next'
import { ArticleCard } from '@/components/ArticleCard'
import { PageHead } from '@/components/PageHead'
import { getPosts } from '@/lib/data'

export const revalidate = 60
export const metadata: Metadata = { title: 'Artikel', description: 'Artikel seputar helm: cara memilih ukuran, jenis helm, dan perawatan.', alternates: { canonical: '/artikel' } }

export default async function Articles() {
  const { data, error } = await getPosts()
  const [f, ...rest] = data
  return (
    <>
      <PageHead title="Artikel" lead="Panduan memilih ukuran, mengenal jenis helm, dan merawatnya supaya awet." crumbs={[['Artikel']]} />
      <section className="band sec-l"><div className="w">
        {error ? <div className="empty"><h3>Artikel gagal dimuat</h3><p>Coba muat ulang halaman.</p></div>
          : !f ? <div className="empty"><h3>Belum ada artikel</h3><p>Artikel pertama akan tampil di sini.</p></div>
          : <>
            <ArticleCard p={f} big />
            {rest.length ? <div className="pl" style={{ marginTop: 22 }}>{rest.map((p) => <ArticleCard key={p.id} p={p} />)}</div> : null}
          </>}
      </div></section>
    </>
  )
}
