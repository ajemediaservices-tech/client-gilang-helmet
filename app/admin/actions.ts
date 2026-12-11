'use server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireAdmin } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'
import { slugify } from '@/lib/format'
import { CATEGORIES, ORDER_STATUS } from '@/lib/types'
import type { ActionState } from '@/app/actions'

type SB = Awaited<ReturnType<typeof requireAdmin>>
const s = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim()
const n = (fd: FormData, k: string) => { const v = s(fd, k); return v === '' ? null : Math.max(0, Math.round(Number(v))) }
const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/svg+xml': 'svg' }
const refresh = () => revalidatePath('/', 'layout')

/** Unggah gambar ke bucket "media". null = tidak ada file baru; string = URL publik. */
async function upload(sb: SB, fd: FormData, key: string, folder: string): Promise<string | null> {
  const f = fd.get(key)
  if (!(f instanceof File) || f.size === 0) return null
  if (!EXT[f.type]) throw new Error('Format gambar harus JPG, PNG, WebP, atau SVG.')
  if (f.size > 5 * 1024 * 1024) throw new Error('Ukuran gambar maksimal 5 MB.')
  const path = `${folder}/${crypto.randomUUID()}.${EXT[f.type]}`
  const { error } = await sb.storage.from('media').upload(path, f, { contentType: f.type, cacheControl: '31536000' })
  if (error) throw new Error('Gagal mengunggah gambar: ' + error.message)
  return sb.storage.from('media').getPublicUrl(path).data.publicUrl
}
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e))
const dbErr = (e: { code?: string; message: string }) => (e.code === '23505' ? 'Slug sudah dipakai. Ganti slug.' : e.message)

// ---------- auth ----------
export async function login(_: ActionState, fd: FormData): Promise<ActionState> {
  const sb = await createClient()
  const { error } = await sb.auth.signInWithPassword({ email: s(fd, 'email'), password: String(fd.get('password') ?? '') })
  if (error) return { error: 'Email atau password salah.' }
  const { data: ok } = await sb.rpc('is_admin')
  if (!ok) { await sb.auth.signOut(); return { error: 'Akun ini bukan admin. Tambahkan user_id-nya ke tabel admins.' } }
  redirect('/admin')
}

export async function logout() {
  const sb = await createClient()
  await sb.auth.signOut()
  redirect('/admin/login')
}

// ---------- produk ----------
export async function saveProduct(_: ActionState, fd: FormData): Promise<ActionState> {
  const sb = await requireAdmin()
  const id = s(fd, 'id')
  const category = s(fd, 'category')
  if (!(category in CATEGORIES)) return { error: 'Kategori tidak valid.' }
  const row: Record<string, unknown> = {
    name: s(fd, 'name'), slug: slugify(s(fd, 'slug') || s(fd, 'name')), category,
    price: n(fd, 'price') ?? 0, compare_price: n(fd, 'compare_price'), label: s(fd, 'label'), stock: n(fd, 'stock') ?? 0,
    sizes: s(fd, 'sizes').split(',').map((x) => x.trim()).filter(Boolean), description: s(fd, 'description'),
    featured: fd.get('featured') === 'on', published: fd.get('published') === 'on', updated_at: new Date().toISOString(),
  }
  if (!row.name || !row.slug) return { error: 'Nama produk wajib diisi.' }
  try {
    const img = await upload(sb, fd, 'image', 'produk')
    if (img) row.image_url = img
    else if (fd.get('remove_image') === 'on') row.image_url = ''
  } catch (e) { return { error: msg(e) } }
  const { error } = id ? await sb.from('products').update(row).eq('id', id) : await sb.from('products').insert(row)
  if (error) return { error: dbErr(error) }
  refresh()
  redirect('/admin')
}

export async function deleteProduct(fd: FormData) {
  const sb = await requireAdmin()
  await sb.from('products').delete().eq('id', s(fd, 'id'))
  refresh()
}

// ---------- banner ----------
export async function saveBanner(_: ActionState, fd: FormData): Promise<ActionState> {
  const sb = await requireAdmin()
  const id = s(fd, 'id')
  const link = s(fd, 'cta_link')
  if (link && !link.startsWith('/')) return { error: 'Tujuan tombol harus tautan internal, diawali "/".' }
  const clamp = (v: number | null, lo: number, hi: number, d: number) => (v === null || Number.isNaN(v) ? d : Math.min(hi, Math.max(lo, v)))
  const row: Record<string, unknown> = {
    title: s(fd, 'title'), subtitle: s(fd, 'subtitle'), cta_text: s(fd, 'cta_text'), cta_link: link, sort: n(fd, 'sort') ?? 0, active: fd.get('active') === 'on',
    mobile_fit: s(fd, 'mobile_fit') === 'contain' ? 'contain' : 'cover',
    mobile_pos_x: Math.round(clamp(Number(s(fd, 'mobile_pos_x')), 0, 100, 50)),
    mobile_pos_y: Math.round(clamp(Number(s(fd, 'mobile_pos_y')), 0, 100, 50)),
    mobile_zoom: Math.round(clamp(Number(s(fd, 'mobile_zoom')), 1, 3, 1) * 100) / 100,
  }
  if (!row.title) return { error: 'Judul wajib diisi.' }
  try {
    const img = await upload(sb, fd, 'image', 'banner')
    if (img) row.image_url = img
    else if (fd.get('remove_image') === 'on') row.image_url = ''
  } catch (e) { return { error: msg(e) } }
  const { error } = id ? await sb.from('banners').update(row).eq('id', id) : await sb.from('banners').insert(row)
  if (error) return { error: /mobile_/.test(error.message) ? 'Kolom pengaturan ponsel belum ada di database. Jalankan migrasi 20261211000000_banner_mobile.sql di Supabase SQL Editor.' : error.message }
  refresh()
  redirect('/admin/banner')
}

export async function deleteBanner(fd: FormData) {
  const sb = await requireAdmin()
  await sb.from('banners').delete().eq('id', s(fd, 'id'))
  refresh()
}

// ---------- artikel ----------
export async function savePost(_: ActionState, fd: FormData): Promise<ActionState> {
  const sb = await requireAdmin()
  const id = s(fd, 'id')
  const row: Record<string, unknown> = {
    title: s(fd, 'title'), slug: slugify(s(fd, 'slug') || s(fd, 'title')), meta_description: s(fd, 'meta_description'),
    excerpt: s(fd, 'excerpt'), body: String(fd.get('body') ?? ''), published: fd.get('published') === 'on',
    published_at: s(fd, 'published_at') || new Date().toISOString().slice(0, 10), updated_at: new Date().toISOString(),
  }
  if (!row.title || !row.slug) return { error: 'Judul wajib diisi.' }
  if (!row.meta_description) return { error: 'Meta description wajib diisi untuk SEO.' }
  try {
    const img = await upload(sb, fd, 'cover', 'artikel')
    if (img) row.cover_url = img
    else if (fd.get('remove_image') === 'on') row.cover_url = ''
  } catch (e) { return { error: msg(e) } }
  const { error } = id ? await sb.from('posts').update(row).eq('id', id) : await sb.from('posts').insert(row)
  if (error) return { error: dbErr(error) }
  refresh()
  redirect('/admin/artikel')
}

export async function deletePost(fd: FormData) {
  const sb = await requireAdmin()
  await sb.from('posts').delete().eq('id', s(fd, 'id'))
  refresh()
}

// ---------- pesanan ----------
export async function updateOrder(_: ActionState, fd: FormData): Promise<ActionState> {
  const sb = await requireAdmin()
  const status = s(fd, 'status')
  if (!(ORDER_STATUS as readonly string[]).includes(status)) return { error: 'Status tidak valid.' }
  const { error } = await sb.from('orders').update({
    status, shipping_cost: n(fd, 'shipping_cost'), tracking_number: s(fd, 'tracking_number'), updated_at: new Date().toISOString(),
  }).eq('id', s(fd, 'id'))
  if (error) return { error: error.message }
  revalidatePath('/admin/pesanan')
  return { ok: true, message: 'Pesanan diperbarui.' }
}

export async function deleteOrder(fd: FormData) {
  const sb = await requireAdmin()
  const { data } = await sb.from('orders').select('proof_path').eq('id', s(fd, 'id')).maybeSingle()
  if (data?.proof_path) await sb.storage.from('proofs').remove([data.proof_path])
  await sb.from('orders').delete().eq('id', s(fd, 'id'))
  revalidatePath('/admin/pesanan')
  redirect('/admin/pesanan')
}

// ---------- pesan & pelanggan ----------
export async function deleteMessage(fd: FormData) {
  const sb = await requireAdmin()
  await sb.from('messages').delete().eq('id', s(fd, 'id'))
  revalidatePath('/admin/pesan')
}

export async function deleteSubscriber(fd: FormData) {
  const sb = await requireAdmin()
  await sb.from('subscribers').delete().eq('email', s(fd, 'email'))
  revalidatePath('/admin/pengaturan')
}

// ---------- pengaturan ----------
export async function saveSettings(_: ActionState, fd: FormData): Promise<ActionState> {
  const sb = await requireAdmin()
  const banks = s(fd, 'banks').split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((a) => a[0])
    .map(([bank, number = '', holder = '']) => ({ bank, number, holder }))
  const row: Record<string, unknown> = {
    name: s(fd, 'name') || 'Nama Toko', company: s(fd, 'company'), whatsapp: s(fd, 'whatsapp'), email: s(fd, 'email'),
    instagram: s(fd, 'instagram'), address: s(fd, 'address'), about: String(fd.get('about') ?? '').trim(), banks, updated_at: new Date().toISOString(),
  }
  if (row.instagram && !/^https:\/\//.test(String(row.instagram))) return { error: 'Tautan Instagram harus diawali https://' }
  try {
    const logo = await upload(sb, fd, 'logo', 'toko')
    if (logo) row.logo_url = logo; else if (fd.get('remove_logo') === 'on') row.logo_url = ''
    const qris = await upload(sb, fd, 'qris', 'toko')
    if (qris) row.qris_url = qris; else if (fd.get('remove_qris') === 'on') row.qris_url = ''
  } catch (e) { return { error: msg(e) } }
  const { error } = await sb.from('settings').update(row).eq('id', 1)
  if (error) return { error: error.message }
  const pass = String(fd.get('new_password') ?? '')
  if (pass) {
    if (pass.length < 8) return { error: 'Pengaturan tersimpan, tetapi password baru minimal 8 karakter.' }
    const r = await sb.auth.updateUser({ password: pass })
    if (r.error) return { error: 'Pengaturan tersimpan, tetapi password gagal diganti: ' + r.error.message }
  }
  refresh()
  return { ok: true, message: 'Pengaturan disimpan.' }
}
