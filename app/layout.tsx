import type { Metadata, Viewport } from 'next'
import '@fontsource-variable/plus-jakarta-sans'
import './globals.css'
import { CartProvider } from '@/components/Cart'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { ScrollTop } from '@/components/ScrollTop'
import { getSettings } from '@/lib/data'
import { siteUrl } from '@/lib/format'

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings()
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: `${s.name} | Helm dan perlengkapan berkendara`, template: `%s | ${s.name}` },
    description: 'Helm, sarung tangan, goggle, dan aksesoris berkendara. Pesan online, bayar transfer atau QRIS.',
    openGraph: { siteName: s.name, locale: 'id_ID', type: 'website' },
  }
}
export const viewport: Viewport = { width: 'device-width', initialScale: 1 }

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings()
  return (
    <html lang="id">
      <body>
        <a className="skip" href="#main">Lewati ke konten</a>
        <CartProvider>
          <Header name={s.name} logo={s.logo_url} />
          <main id="main" tabIndex={-1}>{children}</main>
          <Footer s={s} />
          <ScrollTop />
        </CartProvider>
      </body>
    </html>
  )
}
