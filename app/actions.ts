'use server'
import { createPublicClient } from '@/lib/supabase/server'
import { getSettings } from '@/lib/data'
import { waLink } from '@/lib/format'

export type ActionState = { ok?: boolean; error?: string; message?: string; data?: Record<string, string> }

const s = (fd: FormData, k: string) => String(fd.get(k) ?? '').trim()

export async function createOrder(_: ActionState, fd: FormData): Promise<ActionState> {
  let items: unknown
  try { items = JSON.parse(s(fd, 'items')) } catch { return { error: 'Keranjang tidak terbaca. Muat ulang halaman.' } }
  const customer = {
    name: s(fd, 'name'), whatsapp: s(fd, 'whatsapp'), email: s(fd, 'email'), address: s(fd, 'address'),
    city: s(fd, 'city'), province: s(fd, 'province'), postal_code: s(fd, 'postal_code'),
    shipping_method: s(fd, 'shipping_method'), payment_method: s(fd, 'payment_method'), note: s(fd, 'note'),
  }
  const { data, error } = await createPublicClient().rpc('create_order', { customer, items })
  if (error) {
    if (/fetch failed|network/i.test(error.message)) return { error: 'Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.' }
    return { error: error.message || 'Pesanan gagal dibuat.' }
  }
  const r = data as { code: string; token: string }
  return { ok: true, data: { code: r.code, token: r.token } }
}

const EXT: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

export async function uploadProof(_: ActionState, fd: FormData): Promise<ActionState> {
  const code = s(fd, 'code'), token = s(fd, 'token')
  const file = fd.get('file')
  if (!(file instanceof File) || file.size === 0) return { error: 'Pilih foto bukti pembayaran.' }
  if (!EXT[file.type]) return { error: 'Format harus JPG, PNG, atau WebP.' }
  if (file.size > 5 * 1024 * 1024) return { error: 'Ukuran maksimal 5 MB.' }
  const sb = createPublicClient()
  const { data: order } = await sb.rpc('get_order', { p_code: code, p_token: token })
  if (!order) return { error: 'Pesanan tidak ditemukan.' }
  const path = `${code}/${Date.now()}.${EXT[file.type]}`
  const up = await sb.storage.from('proofs').upload(path, file, { contentType: file.type })
  if (up.error) return { error: 'Gagal mengunggah: ' + up.error.message }
  const { data: ok, error } = await sb.rpc('attach_proof', { p_code: code, p_token: token, p_path: path })
  if (error || !ok) return { error: 'Bukti terunggah, tetapi status pesanan tidak bisa diperbarui. Hubungi admin.' }
  return { ok: true, message: 'Bukti pembayaran terkirim. Admin akan memverifikasi.' }
}

export async function checkStatus(_: ActionState, fd: FormData): Promise<ActionState> {
  const { data, error } = await createPublicClient().rpc('order_status', { p_code: s(fd, 'code'), p_whatsapp: s(fd, 'whatsapp') })
  if (error) return { error: 'Gagal mengecek status. Coba lagi.' }
  if (!data) return { error: 'Pesanan tidak ditemukan. Periksa nomor pesanan dan nomor WhatsApp.' }
  return { ok: true, message: `Status pesanan ${s(fd, 'code').toUpperCase()}: ${data}` }
}

export async function sendMessage(_: ActionState, fd: FormData): Promise<ActionState> {
  const row = { name: s(fd, 'name'), topic: s(fd, 'topic'), body: s(fd, 'body'), whatsapp: s(fd, 'whatsapp') }
  if (!row.name || !row.body) return { error: 'Nama dan pesan wajib diisi.' }
  const { error } = await createPublicClient().from('messages').insert(row)
  if (error) return { error: 'Pesan gagal terkirim. Coba lagi.' }
  const st = await getSettings()
  const link = waLink(st.whatsapp, `Halo ${st.name}, saya ${row.name}. Topik: ${row.topic}. ${row.body}`)
  return { ok: true, message: 'Pesan tersimpan dan sudah diterima admin.', data: link ? { wa: link } : {} }
}

export async function subscribe(_: ActionState, fd: FormData): Promise<ActionState> {
  const email = s(fd, 'email').toLowerCase()
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: 'Email tidak valid.' }
  const { error } = await createPublicClient().from('subscribers').insert({ email })
  if (error && error.code !== '23505') return { error: 'Gagal mendaftar. Coba lagi.' }
  return { ok: true, message: 'Terima kasih. Email Anda tercatat untuk kabar artikel baru.' }
}
