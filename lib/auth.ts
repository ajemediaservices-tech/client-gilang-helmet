import { redirect } from 'next/navigation'
import { createClient } from './supabase/server'

/** Dipanggil di setiap halaman dan action admin. Mengembalikan klien Supabase yang sudah login sebagai admin. */
export async function requireAdmin() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  if (!data?.claims) redirect('/admin/login')
  const { data: ok } = await supabase.rpc('is_admin')
  if (!ok) redirect('/admin/login?e=bukan-admin')
  return supabase
}
