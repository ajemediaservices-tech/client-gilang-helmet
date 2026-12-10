# Toko Helm (Next.js + Supabase)

Toko online helm dan perlengkapan berkendara: katalog, keranjang, checkout, halaman pembayaran (transfer bank / QRIS + unggah bukti), blog SEO, dan panel admin.

- Next.js 16 (App Router, Server Actions, `proxy.ts`), React 19, TypeScript
- Supabase: Postgres + RLS, Auth (login admin), Storage (gambar produk/banner/artikel, bukti bayar)
- Desain hitam putih, huruf Plus Jakarta Sans (self-hosted lewat @fontsource-variable), motion scroll berbasis CSS

## Menyiapkan

1. **Buat project Supabase**, lalu buka SQL Editor dan jalankan berurutan:
   - `supabase/migrations/20261210000000_toko_helm.sql` (tabel, RLS, fungsi checkout, bucket storage)
   - `supabase/migrations/20261210010000_grants.sql` (izin tabel untuk role API; tanpa ini muncul "permission denied for table")
   - `supabase/seed.sql` (data contoh: 12 produk, 3 artikel, baris pengaturan)

   Atau dengan Supabase CLI: `supabase link --project-ref <ref>` lalu `supabase db push` dan jalankan seed.

2. **Buat akun admin.** Di Supabase > Authentication > Users > Add user (email + password, centang auto confirm). Lalu di SQL Editor:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'email-admin@contoh.com';
   ```
   Matikan juga pendaftaran publik: Authentication > Sign In / Providers > nonaktifkan "Allow new users to sign up".

3. **Isi variabel lingkungan.** Salin `.env.example` ke `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   NEXT_PUBLIC_SITE_URL=https://domainanda.com
   ```

4. **Jalankan:**
   ```
   npm install
   npm run dev
   ```
   Buka http://localhost:3000, admin di http://localhost:3000/admin.

5. **Deploy ke Vercel:** impor repo, isi tiga variabel di atas, deploy.

## Halaman

| Rute | Isi |
| --- | --- |
| `/` | Slider banner, Seri terbaru, FAQ (dengan data terstruktur FAQPage), artikel terbaru |
| `/produk` | Semua produk, filter ketersediaan, harga, kategori, urutan, pencarian, halaman |
| `/produk/[slug]` | Detail produk, pilih ukuran dan jumlah, data terstruktur Product |
| `/keranjang` | Keranjang (disimpan di browser pembeli) dan catatan pesanan |
| `/checkout` | Data pembeli, pengiriman, metode bayar. Membuat pesanan lalu ke halaman pembayaran |
| `/pembayaran` | Tagihan pesanan (lewat tautan berisi token), rekening/QRIS, unggah bukti, konfirmasi WhatsApp, cek status |
| `/hubungi-kami` | Kontak toko dan formulir pesan (masuk ke admin, bisa lanjut WhatsApp) |
| `/syarat-ketentuan`, `/tentang-kami` | Halaman info. Isi Tentang kami diatur di admin |
| `/blog`, `/blog/[slug]` | Blog SEO: meta description, canonical, Open Graph, data terstruktur BlogPosting |
| `/sitemap.xml`, `/robots.txt` | Otomatis dari produk dan artikel |
| `/admin` | Produk, Banner marketing, Artikel, Pesanan, Pesan, Pengaturan toko |

## Keamanan dan alur data

- Semua tabel memakai RLS. Pengunjung hanya bisa membaca produk, banner, artikel terbit, dan pengaturan toko.
- **Harga tidak dipercaya dari browser.** Checkout memanggil fungsi `create_order` yang mengambil harga dari database, memeriksa ukuran dan stok, mengunci baris produk, lalu mengurangi stok.
- Pembeli tidak bisa membaca tabel pesanan. Halaman pembayaran memakai `get_order(kode, token)`; token ada di tautan setelah checkout. Cek status tanpa token memakai kode pesanan + nomor WhatsApp.
- Bukti bayar masuk bucket privat `proofs`, hanya bisa diunggah ke folder pesanan yang masih menunggu pembayaran, dan hanya admin yang bisa melihatnya (signed URL).
- Admin = user Supabase Auth yang terdaftar di tabel `admins`. Dicek di setiap halaman dan server action admin, bukan hanya di `proxy.ts`.

## Catatan

- Harga, stok, FAQ, dan Syarat dan ketentuan adalah draf. Sesuaikan sebelum toko dibuka (FAQ ada di `app/page.tsx`, ketentuan di `app/syarat-ketentuan/page.tsx`).
- Ongkos kirim diisi admin per pesanan; belum ada integrasi API ongkir atau payment gateway.
- Membatalkan pesanan tidak mengembalikan stok otomatis.
- Halaman toko di-cache 60 detik dan langsung diperbarui setiap kali admin menyimpan perubahan.
