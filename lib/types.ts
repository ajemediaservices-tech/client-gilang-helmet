export type Category = 'helm' | 'sarung-tangan' | 'goggle' | 'aksesoris'
export type Product = {
  id: string; slug: string; name: string; category: Category; price: number; compare_price: number | null
  label: '' | 'Sale' | 'Baru'; stock: number; sizes: string[]; description: string; image_url: string
  featured: boolean; published: boolean; created_at: string
}
export type Banner = {
  id: string; title: string; subtitle: string; cta_text: string; cta_link: string; image_url: string; sort: number; active: boolean
  // Tampilan di ponsel (kolom dari migrasi 20261211000000_banner_mobile.sql; bisa belum ada di database lama)
  mobile_fit?: 'cover' | 'contain'; mobile_pos_x?: number; mobile_pos_y?: number; mobile_zoom?: number
}
export type Post = {
  id: string; slug: string; title: string; meta_description: string; excerpt: string; body: string
  cover_url: string; published: boolean; published_at: string; updated_at: string
}
export type Bank = { bank: string; number: string; holder: string }
export type Settings = {
  name: string; company: string; logo_url: string; whatsapp: string; email: string; instagram: string
  address: string; banks: Bank[]; qris_url: string; about: string
}
export type OrderItem = { name: string; price: number; size: string | null; qty: number }
export type PublicOrder = {
  code: string; status: string; customer_name: string; whatsapp: string; address: string; city: string; province: string
  postal_code: string; shipping_method: string; payment_method: 'Transfer bank' | 'QRIS'; subtotal: number
  shipping_cost: number | null; tracking_number: string; has_proof: boolean; created_at: string; items: OrderItem[]
}
// Kategori yang dijual dan ditampilkan di toko. Saat ini hanya helm; kategori lain tetap diizinkan database
// dan tinggal ditambahkan ke sini bila produknya sudah tersedia.
export const CATEGORIES: Partial<Record<Category, string>> = { helm: 'Helm' }
export const SHOP_CATEGORIES = Object.keys(CATEGORIES) as Category[]
export const ORDER_STATUS = ['Menunggu pembayaran', 'Menunggu verifikasi', 'Dibayar', 'Dikirim', 'Selesai', 'Dibatalkan'] as const
export const SHIPPING = ['Kurir reguler', 'Kurir kilat', 'Ambil di toko'] as const
