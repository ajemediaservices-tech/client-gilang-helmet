import type { MetadataRoute } from 'next'
import { siteUrl } from '@/lib/format'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', // /admin sengaja tidak disebut di sini supaya alamatnya tidak terlihat di robots.txt; halaman admin sudah bertanda noindex.
    disallow: ['/keranjang', '/checkout', '/pembayaran?'] },
    sitemap: `${siteUrl()}/sitemap.xml`,
  }
}
