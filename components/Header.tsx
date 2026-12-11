'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { useCart } from './Cart'
import { CATEGORIES } from '@/lib/types'

const LINKS = [
  ['/pembayaran', 'Pembayaran'],
  ['/hubungi-kami', 'Hubungi kami'],
  ['/syarat-ketentuan', 'Syarat dan ketentuan'],
  ['/tentang-kami', 'Tentang kami'],
  ['/blog', 'Blog'],
] as const

export function Header({ name, logo }: { name: string; logo: string }) {
  const path = usePathname()
  const { count, ready } = useCart()
  const [menu, setMenu] = useState(false)
  const [dd, setDd] = useState(false)
  const ddRef = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  useEffect(() => { setMenu(false); setDd(false) }, [path])
  useEffect(() => {
    const click = (e: MouseEvent) => { if (!ddRef.current?.contains(e.target as Node)) setDd(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setDd(false); setMenu(false) } }
    document.addEventListener('click', click); document.addEventListener('keydown', key)
    return () => { document.removeEventListener('click', click); document.removeEventListener('keydown', key) }
  }, [])

  return (
    <header className={'top sec-d' + (scrolled ? ' scrolled' : '')}>
      <div className="w hb">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <Link className="logo" href="/" aria-label={`${name}, beranda`}><img src={logo || '/logo-scallop-helmet.png'} alt={name} width={61} height={54} /></Link>
        <nav className={'mn' + (menu ? ' open' : '')} id="nav" aria-label="Navigasi utama">
          <div className="dd" ref={ddRef}>
            <button type="button" aria-expanded={dd} aria-controls="ddl" onClick={() => setDd(!dd)}>
              Produk <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
            </button>
            <ul id="ddl" hidden={!dd}>
              <li><Link href="/produk">Semua produk</Link></li>
              {Object.entries(CATEGORIES).map(([k, v]) => <li key={k}><Link href={`/produk?kategori=${k}`}>{v}</Link></li>)}
            </ul>
          </div>
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href || (href === '/blog' && path.startsWith('/blog')) ? 'page' : undefined}>{label}</Link>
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
