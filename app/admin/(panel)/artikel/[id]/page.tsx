import Link from 'next/link'
import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/auth'
import type { Post } from '@/lib/types'
import { PostForm } from './PostForm'

export default async function EditPost({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const sb = await requireAdmin()
  let p: Partial<Post> = { published: true, published_at: new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Jakarta' }) }
  if (id !== 'baru') {
    const { data } = await sb.from('posts').select('*').eq('id', id).maybeSingle()
    if (!data) notFound()
    p = data as Post
  }
  const { data: s } = await sb.from('settings').select('name').eq('id', 1).maybeSingle()
  return (
    <>
      <p className="crumb"><Link href="/admin/artikel">Artikel</Link> / {id === 'baru' ? 'Tulis' : 'Ubah'}</p>
      <h2 style={{ marginBottom: 20 }}>{id === 'baru' ? 'Tulis artikel' : p.title}</h2>
      <PostForm p={p} storeName={s?.name ?? ''} />
    </>
  )
}
