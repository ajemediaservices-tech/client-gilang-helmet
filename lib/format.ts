export const rp = (n: number | null | undefined) => 'Rp' + Math.round(Number(n) || 0).toLocaleString('id-ID')

export const fdate = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split('-').map(Number)
  return y ? new Date(y, m - 1, d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
}

export const slugify = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80)

export const waNumber = (raw: string) => {
  let n = raw.replace(/\D/g, '')
  if (n.startsWith('0')) n = '62' + n.slice(1)
  return n
}
export const waLink = (raw: string, text: string) => (waNumber(raw) ? `https://wa.me/${waNumber(raw)}?text=${encodeURIComponent(text)}` : '')

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '')

export const readingMinutes = (body: string) => Math.max(1, Math.round(body.split(/\s+/).length / 200))
