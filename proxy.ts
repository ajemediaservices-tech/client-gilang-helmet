import type { NextRequest } from 'next/server'
import { updateSession } from '@/lib/supabase/proxy'

// Menyegarkan sesi Supabase dan mengalihkan tamu dari /admin. Pemeriksaan hak admin yang sebenarnya ada di app/admin/(panel)/layout.tsx.
export async function proxy(request: NextRequest) {
  return updateSession(request)
}

export const config = { matcher: ['/admin/:path*'] }
