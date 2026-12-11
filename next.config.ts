import type { NextConfig } from 'next'

// Domain development jarak jauh (GitHub Codespaces). Tambahkan domain lain di sini bila memakai tunnel lain.
const devHosts = ['*.app.github.dev']

const nextConfig: NextConfig = {
  // Izinkan aset dev server dibuka dari alamat Codespaces
  allowedDevOrigins: devHosts,
  images: {
    // Gambar sudah disajikan CDN Supabase Storage, jadi browser memuatnya langsung
    // tanpa lewat Image Optimization Next.js (tidak perlu remotePatterns, tidak bergantung pada env saat start).
    unoptimized: true,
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
