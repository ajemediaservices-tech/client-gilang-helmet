'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useCart } from './Cart'

const LINKS = [
  ['/produk', 'Katalog helm'],
  ['/pembayaran', 'Pembayaran'],
  ['/hubungi-kami', 'Hubungi kami'],
  ['/syarat-ketentuan', 'Syarat dan ketentuan'],
  ['/tentang-kami', 'Tentang kami'],
  ['/artikel', 'Artikel'],
] as const

export function Header({ name, logo }: { name: string; logo: string }) {
  const path = usePathname()
  const { count, ready } = useCart()
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => { setMenu(false) }, [path])
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false) }
    on(); window.addEventListener('scroll', on, { passive: true }); document.addEventListener('keydown', key)
    return () => { window.removeEventListener('scroll', on); document.removeEventListener('keydown', key) }
  }, [])

  return (
    <header className={'top sec-d' + (scrolled ? ' scrolled' : '')}>
      <div className="w hb">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Link className="logo" href="/" aria-label={`${name}, beranda`}><img src={logo || '/logo-scallop-helmet.png'} alt={name} width={64} height={56} /></Link>
        <nav className={'mn' + (menu ? ' open' : '')} id="nav" aria-label="Navigasi utama">
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href || path.startsWith(href + '/') ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="ic">
          <Link className="ib" href="/admin" aria-label="Masuk admin">
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4" /><path d="M4 21c1-4 4-6 8-6s7 2 8 6" /></svg>
          </Link>
          <Link className="ib" href="/keranjang" aria-label={`Keranjang, ${count} barang`}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 8h14l-1 13H6z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
            {ready && count > 0 ? <b key={count}>{count}</b> : null}
          </Link>
          <button className="ib mt" type="button" aria-label={menu ? 'Tutup menu' : 'Buka menu'} aria-expanded={menu} aria-controls="nav" onClick={() => setMenu(!menu)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{menu ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 7h18M3 12h18M3 17h18" />}</svg>
          </button>
        </div>
      </div>
    </header>
  )
}
