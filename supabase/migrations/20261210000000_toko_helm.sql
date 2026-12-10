-- Toko Helm: skema awal
-- Jalankan di Supabase SQL Editor atau lewat `supabase db push`.

-- ============ ADMIN ============
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
create policy "admin lihat baris sendiri" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins where user_id = (select auth.uid())) $$;
grant execute on function public.is_admin() to anon, authenticated;

-- ============ PENGATURAN TOKO (satu baris) ============
create table public.settings (
  id int primary key default 1 check (id = 1),
  name text not null default 'Nama Toko',
  company text not null default '',
  logo_url text not null default '',
  whatsapp text not null default '',
  email text not null default '',
  instagram text not null default '',
  address text not null default '',
  banks jsonb not null default '[]'::jsonb,   -- [{ "bank": "BCA", "number": "123", "holder": "Nama" }]
  qris_url text not null default '',
  about text not null default '',
  updated_at timestamptz not null default now()
);
alter table public.settings enable row level security;
create policy "publik baca pengaturan" on public.settings for select to anon, authenticated using (true);
create policy "admin ubah pengaturan" on public.settings for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ============ PRODUK ============
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  name text not null check (length(name) between 1 and 160),
  category text not null check (category in ('helm', 'sarung-tangan', 'goggle', 'aksesoris')),
  price int not null check (price >= 0),
  compare_price int check (compare_price is null or compare_price >= 0),
  label text not null default '' check (label in ('', 'Sale', 'Baru')),
  stock int not null default 0 check (stock >= 0),
  sizes text[] not null default '{}',
  description text not null default '',
  image_url text not null default '',
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_idx on public.products (category) where published;
alter table public.products enable row level security;
create policy "publik baca produk aktif" on public.products for select to anon, authenticated
  using (published or (select public.is_admin()));
create policy "admin tambah produk" on public.products for insert to authenticated with check ((select public.is_admin()));
create policy "admin ubah produk" on public.products for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin hapus produk" on public.products for delete to authenticated using ((select public.is_admin()));

-- ============ BANNER MARKETING ============
create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  subtitle text not null default '',
  cta_text text not null default '',
  cta_link text not null default '',
  image_url text not null default '',
  sort int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
alter table public.banners enable row level security;
create policy "publik baca banner aktif" on public.banners for select to anon, authenticated
  using (active or (select public.is_admin()));
create policy "admin tambah banner" on public.banners for insert to authenticated with check ((select public.is_admin()));
create policy "admin ubah banner" on public.banners for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin hapus banner" on public.banners for delete to authenticated using ((select public.is_admin()));

-- ============ ARTIKEL BLOG ============
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9-]+$'),
  title text not null,
  meta_description text not null default '',
  excerpt text not null default '',
  body text not null default '',
  cover_url text not null default '',
  published boolean not null default true,
  published_at date not null default current_date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.posts enable row level security;
create policy "publik baca artikel terbit" on public.posts for select to anon, authenticated
  using ((published and published_at <= current_date) or (select public.is_admin()));
create policy "admin tambah artikel" on public.posts for insert to authenticated with check ((select public.is_admin()));
create policy "admin ubah artikel" on public.posts for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin hapus artikel" on public.posts for delete to authenticated using ((select public.is_admin()));

-- ============ PESANAN ============
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  access_token uuid not null default gen_random_uuid(),
  status text not null default 'Menunggu pembayaran' check (status in
    ('Menunggu pembayaran', 'Menunggu verifikasi', 'Dibayar', 'Dikirim', 'Selesai', 'Dibatalkan')),
  customer_name text not null,
  whatsapp text not null,
  email text not null default '',
  address text not null,
  city text not null,
  province text not null,
  postal_code text not null,
  shipping_method text not null,
  payment_method text not null check (payment_method in ('Transfer bank', 'QRIS')),
  note text not null default '',
  subtotal int not null default 0,
  shipping_cost int,
  tracking_number text not null default '',
  proof_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table public.order_items (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  name text not null,
  price int not null,
  size text,
  qty int not null check (qty > 0)
);
create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
-- Pembeli tidak membaca tabel langsung; mereka memakai fungsi di bawah dengan kode + token.
create policy "admin baca pesanan" on public.orders for select to authenticated using ((select public.is_admin()));
create policy "admin ubah pesanan" on public.orders for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "admin hapus pesanan" on public.orders for delete to authenticated using ((select public.is_admin()));
create policy "admin baca item pesanan" on public.order_items for select to authenticated using ((select public.is_admin()));

-- Membuat pesanan: harga diambil dari database, stok dikunci dan dikurangi.
create or replace function public.create_order(customer jsonb, items jsonb)
returns jsonb language plpgsql security definer set search_path = ''
as $$
declare
  o_id uuid; o_code text; o_token uuid;
  it jsonb; pr public.products%rowtype; q int; sz text; total int := 0; f text;
begin
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) = 0 then
    raise exception 'Keranjang kosong';
  end if;
  if jsonb_array_length(items) > 50 then raise exception 'Terlalu banyak item'; end if;
  foreach f in array array['name','whatsapp','address','city','province','postal_code','shipping_method','payment_method'] loop
    if coalesce(btrim(customer ->> f), '') = '' then raise exception 'Kolom % wajib diisi', f; end if;
  end loop;
  if regexp_replace(customer ->> 'whatsapp', '\D', '', 'g') !~ '^\d{9,15}$' then raise exception 'Nomor WhatsApp tidak valid'; end if;
  if customer ->> 'postal_code' !~ '^\d{5}$' then raise exception 'Kode pos harus 5 angka'; end if;
  if customer ->> 'shipping_method' not in ('Kurir reguler', 'Kurir kilat', 'Ambil di toko') then raise exception 'Metode pengiriman tidak valid'; end if;

  o_code := 'INV' || to_char(now() at time zone 'Asia/Jakarta', 'YYYYMMDD') || '-'
            || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.orders (code, customer_name, whatsapp, email, address, city, province, postal_code,
                             shipping_method, payment_method, note)
  values (o_code, left(btrim(customer ->> 'name'), 120), left(btrim(customer ->> 'whatsapp'), 20),
          left(coalesce(btrim(customer ->> 'email'), ''), 160), left(btrim(customer ->> 'address'), 500),
          left(btrim(customer ->> 'city'), 120), left(btrim(customer ->> 'province'), 120), customer ->> 'postal_code',
          customer ->> 'shipping_method', customer ->> 'payment_method', left(coalesce(customer ->> 'note', ''), 1000))
  returning id, access_token into o_id, o_token;

  for it in select value from jsonb_array_elements(items) loop
    q := nullif(it ->> 'qty', '')::int;
    if q is null or q < 1 or q > 99 then raise exception 'Jumlah tidak valid'; end if;
    select * into pr from public.products where id = (it ->> 'product_id')::uuid and published for update;
    if not found then raise exception 'Produk tidak ditemukan'; end if;
    sz := nullif(btrim(coalesce(it ->> 'size', '')), '');
    if cardinality(pr.sizes) > 0 and (sz is null or not (sz = any (pr.sizes))) then
      raise exception 'Ukuran % tidak tersedia untuk %', coalesce(sz, '-'), pr.name;
    end if;
    if pr.stock < q then raise exception 'Stok % tidak cukup (sisa %)', pr.name, pr.stock; end if;
    update public.products set stock = stock - q, updated_at = now() where id = pr.id;
    insert into public.order_items (order_id, product_id, name, price, size, qty)
    values (o_id, pr.id, pr.name, pr.price, sz, q);
    total := total + pr.price * q;
  end loop;

  update public.orders set subtotal = total where id = o_id;
  return jsonb_build_object('code', o_code, 'token', o_token);
end $$;

-- Pembeli membuka pesanannya sendiri dengan kode + token dari tautan setelah checkout.
create or replace function public.get_order(p_code text, p_token uuid)
returns jsonb language sql stable security definer set search_path = ''
as $$
  select jsonb_build_object(
    'code', o.code, 'status', o.status, 'customer_name', o.customer_name, 'whatsapp', o.whatsapp,
    'address', o.address, 'city', o.city, 'province', o.province, 'postal_code', o.postal_code,
    'shipping_method', o.shipping_method, 'payment_method', o.payment_method,
    'subtotal', o.subtotal, 'shipping_cost', o.shipping_cost, 'tracking_number', o.tracking_number,
    'has_proof', o.proof_path is not null, 'created_at', o.created_at,
    'items', coalesce((select jsonb_agg(jsonb_build_object('name', i.name, 'price', i.price, 'size', i.size, 'qty', i.qty) order by i.id)
                       from public.order_items i where i.order_id = o.id), '[]'::jsonb))
  from public.orders o where o.code = p_code and o.access_token = p_token
$$;

-- Cek status dengan kode pesanan + nomor WhatsApp (tanpa token).
create or replace function public.order_status(p_code text, p_whatsapp text)
returns text language sql stable security definer set search_path = ''
as $$
  select o.status from public.orders o
  where o.code = upper(btrim(p_code))
    and right(regexp_replace(o.whatsapp, '\D', '', 'g'), 9) = right(regexp_replace(p_whatsapp, '\D', '', 'g'), 9)
    and length(regexp_replace(p_whatsapp, '\D', '', 'g')) >= 9
$$;

-- Dipakai policy storage: boleh unggah bukti hanya ke folder pesanan yang masih menunggu.
create or replace function public.order_accepts_proof(p_code text)
returns boolean language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.orders where code = p_code and status in ('Menunggu pembayaran', 'Menunggu verifikasi')) $$;

create or replace function public.attach_proof(p_code text, p_token uuid, p_path text)
returns boolean language plpgsql security definer set search_path = ''
as $$
begin
  if p_path not like p_code || '/%' then raise exception 'Lokasi berkas tidak valid'; end if;
  update public.orders
     set proof_path = p_path,
         status = case when status = 'Menunggu pembayaran' then 'Menunggu verifikasi' else status end,
         updated_at = now()
   where code = p_code and access_token = p_token and status in ('Menunggu pembayaran', 'Menunggu verifikasi');
  return found;
end $$;

revoke execute on function public.create_order(jsonb, jsonb), public.get_order(text, uuid), public.order_status(text, text),
  public.order_accepts_proof(text), public.attach_proof(text, uuid, text) from public;
grant execute on function public.create_order(jsonb, jsonb), public.get_order(text, uuid), public.order_status(text, text),
  public.order_accepts_proof(text), public.attach_proof(text, uuid, text) to anon, authenticated;

-- ============ PESAN & PELANGGAN BLOG ============
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 120),
  topic text not null default '' check (length(topic) <= 80),
  body text not null check (length(body) between 1 and 3000),
  whatsapp text not null default '' check (length(whatsapp) <= 20),
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
create policy "siapa saja kirim pesan" on public.messages for insert to anon, authenticated with check (true);
create policy "admin baca pesan" on public.messages for select to authenticated using ((select public.is_admin()));
create policy "admin hapus pesan" on public.messages for delete to authenticated using ((select public.is_admin()));

create table public.subscribers (
  email text primary key check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and length(email) <= 160),
  created_at timestamptz not null default now()
);
alter table public.subscribers enable row level security;
create policy "siapa saja mendaftar" on public.subscribers for insert to anon, authenticated with check (true);
create policy "admin baca pelanggan" on public.subscribers for select to authenticated using ((select public.is_admin()));
create policy "admin hapus pelanggan" on public.subscribers for delete to authenticated using ((select public.is_admin()));

-- ============ STORAGE ============
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('media', 'media', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
  ('proofs', 'proofs', false, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "admin unggah media" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_admin()));
create policy "admin ubah media" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "admin hapus media" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_admin()));
create policy "pembeli unggah bukti" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'proofs' and public.order_accepts_proof((storage.foldername(name))[1]));
create policy "admin baca bukti" on storage.objects for select to authenticated
  using (bucket_id = 'proofs' and (select public.is_admin()));
create policy "admin hapus bukti" on storage.objects for delete to authenticated
  using (bucket_id = 'proofs' and (select public.is_admin()));
