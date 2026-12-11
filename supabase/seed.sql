-- Data contoh. Harga, stok, dan teks adalah contoh: ubah lewat panel admin.
insert into public.settings (id, name, address, about) values (1, 'Scallop Helmet',
  'Alamat toko (jalan, nomor, kecamatan), Kota, Provinsi',
  E'Tulis cerita toko di sini lewat Admin, Pengaturan toko: sejak kapan toko berdiri, siapa yang mengelola, dan kenapa memilih produk yang dijual.\n\nParagraf kedua bisa menjelaskan cara toko memilih dan mengecek produk sebelum dikirim.')
on conflict (id) do nothing;

insert into public.products (slug, name, category, price, compare_price, label, stock, sizes, description, featured) values
('helm-open-face-classic-hitam-doff', 'Helm Open Face Classic - Hitam Doff', 'helm', 450000, 550000, 'Sale', 8, '{M,L,XL}', 'Helm open face bergaya klasik dengan cangkang finishing doff. Cantumkan di sini nomor SNI, bahan cangkang, berat, dan isi kemasan.', true),
('helm-open-face-classic-putih-gading', 'Helm Open Face Classic - Putih Gading', 'helm', 450000, 550000, 'Sale', 5, '{M,L,XL}', 'Varian warna putih gading dari seri Open Face Classic.', true),
('helm-retro-full-face-hitam', 'Helm Retro Full Face - Hitam', 'helm', 850000, null, 'Baru', 4, '{M,L,XL}', 'Helm full face bergaya retro. Lengkapi dengan detail visor, ventilasi, dan standar keamanan.', true),
('helm-half-face-scrambler-abu', 'Helm Half Face Scrambler - Abu', 'helm', 520000, null, 'Baru', 6, '{L,XL}', 'Half face untuk pemakaian harian di kota.', true),
('goggle-classic-lensa-bening', 'Goggle Classic - Lensa Bening', 'goggle', 180000, 220000, 'Sale', 12, '{}', 'Goggle klasik dengan lensa bening untuk berkendara malam.', true),
('goggle-classic-lensa-gelap', 'Goggle Classic - Lensa Gelap', 'goggle', 180000, 220000, 'Sale', 0, '{}', 'Goggle klasik dengan lensa gelap untuk siang hari.', false),
('sarung-tangan-kulit-hitam', 'Sarung Tangan Kulit - Hitam', 'sarung-tangan', 275000, null, 'Baru', 10, '{M,L,XL}', 'Sarung tangan kulit full finger.', true),
('sarung-tangan-half-finger-cokelat', 'Sarung Tangan Half Finger - Cokelat', 'sarung-tangan', 195000, 240000, 'Sale', 7, '{M,L}', 'Sarung tangan half finger warna cokelat.', true),
('visor-bubble-bening', 'Visor Bubble - Bening', 'aksesoris', 120000, null, 'Baru', 15, '{}', 'Visor bubble untuk helm open face dengan kancing tiga titik.', false),
('kaos-logo-hitam', 'Kaos Logo - Hitam', 'aksesoris', 150000, 180000, 'Sale', 20, '{S,M,L,XL}', 'Kaos katun dengan logo toko.', false),
('topi-trucker-krem', 'Topi Trucker - Krem', 'aksesoris', 125000, null, 'Baru', 9, '{}', 'Topi trucker dengan jaring di bagian belakang.', false),
('jas-hujan-ponco-abu', 'Jas Hujan Ponco - Abu', 'aksesoris', 165000, null, '', 0, '{}', 'Jas hujan model ponco, all size.', false)
on conflict (slug) do nothing;

insert into public.posts (slug, title, meta_description, excerpt, published_at, body) values
('cara-mengukur-kepala-untuk-ukuran-helm', 'Cara mengukur kepala sebelum membeli helm',
 'Panduan mengukur lingkar kepala dengan meteran jahit dan mencocokkannya dengan tabel ukuran helm, supaya helm pas dan tidak goyang.',
 'Helm yang terlalu longgar bisa bergeser saat benturan. Begini cara mengukur kepala dengan benar di rumah.', '2026-12-01',
 E'Ukuran helm ditentukan oleh lingkar kepala, bukan tinggi badan atau ukuran baju. Mengukurnya cukup dengan meteran jahit dan cermin.\n\n## Langkah mengukur\n\n- Lingkarkan meteran sekitar satu jari di atas alis, melewati bagian kepala belakang yang paling menonjol.\n- Pastikan meteran rata dan tidak miring.\n- Ukur dua sampai tiga kali, lalu pakai angka terbesar.\n\n## Mencocokkan dengan tabel ukuran\n\nSetiap merek memakai tabel ukuran sendiri. Selalu cocokkan hasil ukur dengan tabel di halaman produk. Jika hasil ukur berada di antara dua ukuran, tanyakan ke admin lewat halaman Hubungi kami sebelum memesan.\n\n## Tanda helm sudah pas\n\nHelm terasa rapat di pipi dan dahi tanpa titik yang menekan sakit. Saat kepala digelengkan, helm ikut bergerak bersama kepala, bukan bergeser sendiri.'),
('beda-helm-open-face-full-face-half-face', 'Beda helm open face, full face, dan half face',
 'Perbedaan helm open face, full face, dan half face dari sisi perlindungan, kenyamanan, dan pemakaian harian. Bantu pilih model yang sesuai.',
 'Tiga model helm paling umum punya kelebihan masing-masing. Pilih sesuai cara Anda berkendara.', '2026-11-20',
 E'Ketiga model ini berbeda pada seberapa banyak bagian wajah dan kepala yang tertutup.\n\n## Full face\n\nMenutup seluruh kepala termasuk dagu. Perlindungannya paling menyeluruh, cocok untuk perjalanan jauh dan kecepatan tinggi.\n\n## Open face\n\nMenutup kepala sampai telinga, wajah terbuka. Ringan dan nyaman di kota. Bisa dipadukan dengan visor bubble atau goggle.\n\n## Half face\n\nMenutup bagian atas kepala. Paling ringan, tetapi perlindungannya paling sedikit.\n\n## Yang wajib dicek di semua model\n\nDi Indonesia, helm untuk pengendara sepeda motor wajib berlabel SNI. Periksa label SNI di bagian belakang helm dan nomor yang tercantum di deskripsi produk.'),
('merawat-busa-dan-visor-helm', 'Merawat busa dan visor helm agar awet',
 'Cara membersihkan busa helm, menghilangkan bau, dan merawat visor agar tidak tergores. Langkah sederhana yang bisa dilakukan di rumah.',
 'Busa yang lembap dan visor yang tergores membuat helm cepat terasa tidak nyaman. Rawat dengan langkah sederhana ini.', '2026-11-05',
 E'Keringat dan debu menumpuk di busa setiap kali helm dipakai. Perawatan rutin menjaga helm tetap nyaman.\n\n## Busa dan lapisan dalam\n\n- Lepas busa jika model helm memungkinkan.\n- Cuci dengan air dan sabun lembut, jangan diperas keras.\n- Keringkan di tempat teduh, bukan di bawah matahari langsung.\n\n## Visor\n\nBersihkan dengan kain mikrofiber dan air. Hindari tisu kering dan cairan pembersih berbahan keras karena bisa meninggalkan goresan halus.\n\n## Penyimpanan\n\nSimpan helm di tempat kering, jangan digantung di spion motor karena bisa merusak busa bagian dalam.')
on conflict (slug) do nothing;
