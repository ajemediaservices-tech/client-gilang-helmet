import { createServerClient } from '@supabase/ssr'
import { createClient as createPlainClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

const url = () => process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'http://localhost:54321'
const key = () => process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? 'missing-key'

/** Klien dengan sesi login (admin, server actions). Membaca cookie, jadi halaman jadi dinamis. */
export async function createClient() {
  const store = await cookies()
  return createServerClient(url(), key(), {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options))
        } catch {
          // Dipanggil dari Server Component: penyegaran sesi ditangani proxy.ts.
        }
      },
    },
  })
}

/** Klien publik tanpa cookie untuk halaman toko, supaya halaman bisa di-cache (ISR). */
export function createPublicClient() {
  return createPlainClient(url(), key(), { auth: { persistSession: false, autoRefreshToken: false } })
}
