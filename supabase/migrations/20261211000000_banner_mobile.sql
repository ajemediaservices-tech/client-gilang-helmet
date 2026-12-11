-- Pengaturan tampilan banner khusus ponsel, diatur dari Admin > Banner marketing.
-- mobile_fit 'cover' = penuhi layar (gambar dipotong, bisa digeser dan di-zoom), 'contain' = muat di layar (gambar utuh).
alter table public.banners
  add column if not exists mobile_fit text not null default 'cover' check (mobile_fit in ('cover', 'contain')),
  add column if not exists mobile_pos_x smallint not null default 50 check (mobile_pos_x between 0 and 100),
  add column if not exists mobile_pos_y smallint not null default 50 check (mobile_pos_y between 0 and 100),
  add column if not exists mobile_zoom numeric(3,2) not null default 1 check (mobile_zoom between 1 and 3);
