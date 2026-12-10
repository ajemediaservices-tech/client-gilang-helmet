import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    // Gambar sudah disajikan CDN Supabase Storage, jadi browser memuatnya langsung
    // tanpa lewat Image Optimization Next.js (tidak perlu remotePatterns, tidak bergantung pada env saat start).
    unoptimized: true,
  },
  experimental: {
    serverActions: { bodySizeLimit: '6mb' },
  },
}

export default nextConfig
