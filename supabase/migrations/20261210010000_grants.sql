-- Izin tabel untuk role API Supabase. Project baru tidak memberi izin ini otomatis.
-- RLS tetap berlaku: GRANT hanya membuka pintu, policy yang menentukan baris mana yang boleh.
grant usage on schema public to anon, authenticated;

grant select on public.settings, public.products, public.banners, public.posts to anon, authenticated;
grant update on public.settings to authenticated;
grant insert, update, delete on public.products, public.banners, public.posts to authenticated;

grant select, update, delete on public.orders to authenticated;
grant select on public.order_items to authenticated;

grant insert on public.messages, public.subscribers to anon, authenticated;
grant select, delete on public.messages, public.subscribers to authenticated;

grant select on public.admins to authenticated;
