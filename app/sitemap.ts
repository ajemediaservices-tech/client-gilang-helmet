import type { MetadataRoute } from 'next'
import { createPublicClient } from '@/lib/supabase/server'
import { siteUrl } from '@/lib/format'
import { SHOP_CATEGORIES } from '@/lib/types'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  const pages = ['', '/produk', '/artikel', '/pembayaran', '/hubungi-kami', '/syarat-ketentuan', '/tentang-kami'].map((p) => ({ url: base + p }))
  try {
    const sb = createPublicClient()
    const [pr, po] = await Promise.all([sb.from('products').select('slug,updated_at').in('category', SHOP_CATEGORIES), sb.from('posts').select('slug,updated_at')])
    return [
      ...pages,
      ...(pr.data ?? []).map((x) => ({ url: `${base}/produk/${x.slug}`, lastModified: x.updated_at })),
      ...(po.data ?? []).map((x) => ({ url: `${base}/artikel/${x.slug}`, lastModified: x.updated_at })),
    ]
  } catch {
    return pages
  }
}
