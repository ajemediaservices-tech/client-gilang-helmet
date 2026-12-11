import Image from 'next/image'
import Link from 'next/link'
import { BigHelmet } from './Art'
import { fdate } from '@/lib/format'
import type { Post } from '@/lib/types'

export function ArticleCard({ p, big = false }: { p: Pick<Post, 'slug' | 'title' | 'excerpt' | 'cover_url' | 'published_at'>; big?: boolean }) {
  return (
    <Link className={'ac' + (big ? ' big' : '')} href={`/artikel/${p.slug}`} data-reveal>
      <div className="cv">{p.cover_url ? <Image src={p.cover_url} alt="" fill sizes={big ? '(max-width:760px) 100vw, 60vw' : '(max-width:620px) 100vw, 33vw'} /> : <BigHelmet className="" />}</div>
      <div className="bd2">
        <span className="note">{fdate(p.published_at)}</span>
        <h3>{p.title}</h3>
        {p.excerpt ? <p>{p.excerpt}</p> : null}
        <span className="link">Selengkapnya <span className="arr" aria-hidden="true">&#8594;</span></span>
      </div>
    </Link>
  )
}
