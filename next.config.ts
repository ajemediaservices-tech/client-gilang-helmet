import type { NextConfig } from 'next'

// Domain development jarak jauh (GitHub Codespaces). Tambahkan domain lain di sini bila memakai tunnel lain.
const devHosts = ['*.app.github.dev']

const nextConfig: NextConfig = {
  // Izinkan aset dev server dibuka dari alamat Codespaces
  allowedDevOrigins: devHosts,
  // Indikator dev Next.js di kanan bawah, supaya tidak menutupi tombol kembali ke atas di kiri bawah
  devIndicators: { position: 'bottom-right' },
  // Blog diganti nama jadi Artikel: alamat lama tetap mengarah ke halaman baru
  async redirects() {
    return [
      { source: '/blog', destination: '/artikel', permanent: true },
      { source: '/blog/:slug', destination: '/artikel/:slug', permanent: true },
    ]
  },
  images: {
    // Foto dari Supabase Storage dikecilkan dan diubah ke AVIF/WebP sesuai ukuran layar (Netlify Image CDN saat online).
    // Pola wildcard tidak bergantung pada variabel env, jadi tidak rusak bila server dijalankan sebelum .env.local diisi.
    remotePatterns: [{ protocol: 'https', hostname: '**.supabase.co', pathname: '/storage/v1/object/public/**' }],
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2678400,
  },
  experimental: {
    serverActions: {
      bodySizeLimit: '6mb',
      // Codespaces meneruskan request lewat proxy, jadi host Origin berbeda dengan host server.
      // Tanpa ini, login admin, checkout, dan semua form ditolak sebagai CSRF.
      allowedOrigins: devHosts,
    },
  },
}

export default nextConfig
