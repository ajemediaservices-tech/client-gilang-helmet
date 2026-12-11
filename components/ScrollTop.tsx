'use client'
import { useEffect, useRef, useState } from 'react'

/** Tombol kecil kiri bawah: muncul setelah scroll, cincin menunjukkan seberapa jauh halaman sudah dibaca. */
export function ScrollTop() {
  const [show, setShow] = useState(false)
  const ref = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setShow(window.scrollY > 600)
      ref.current?.style.setProperty('--p', String(max > 0 ? Math.min(1, window.scrollY / max) : 0))
    }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <button ref={ref} type="button" className={'totop' + (show ? ' show' : '')} aria-label="Kembali ke atas" tabIndex={show ? 0 : -1}
      onClick={() => { window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); document.getElementById('main')?.focus({ preventScroll: true }) }}>
      <svg className="ring" viewBox="0 0 50 50" aria-hidden="true"><circle cx="25" cy="25" r="24" /></svg>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
    </button>
  )
}
