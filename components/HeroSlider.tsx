'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Art, BigHelmet } from './Art'
import { rp } from '@/lib/format'
import type { Banner, Product } from '@/lib/types'

const DUR = 6000

type Slide = { kind: 'img'; b: Banner } | { kind: 'prod'; p: Product } | { kind: 'def' }

/** Slider beranda yang berganti otomatis setiap 6 detik.
 *  Isi: banner dari admin; bila belum ada banner, helm unggulan; bila belum ada produk, satu slide bawaan.
 *  Berhenti saat disorot, saat fokus keyboard di dalamnya, saat tab disembunyikan, lewat tombol jeda, dan bila pengunjung memilih reduced-motion. */
export function HeroSlider({ banners, products }: { banners: Banner[]; products: Product[] }) {
  const slides: Slide[] = banners.length ? banners.map((b) => ({ kind: 'img' as const, b }))
    : products.length ? products.map((p) => ({ kind: 'prod' as const, p })) : [{ kind: 'def' }]
  const n = slides.length
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const [userPaused, setUserPaused] = useState(false)
  const [hold, setHold] = useState(false)
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setUserPaused(true)
    const v = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', v)
    return () => document.removeEventListener('visibilitychange', v)
  }, [])
  const go = useCallback((k: number) => {
    const el = ref.current; if (!el) return
    const next = (k + n) % n
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
    setI(next)
  }, [n])
  const paused = userPaused || hold || hidden
  const cur = slides[i]
  const hc = cur?.kind === 'img' ? 'var(--cream)' : 'var(--ink)'

  return (
    <section className={'hero' + (paused ? ' paused' : '')} aria-label="Sorotan" aria-roledescription="carousel"
      onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setHold(false) }}>
      <div className="sl" ref={ref} tabIndex={0} aria-live={paused ? 'polite' : 'off'}
        onScroll={(e) => { const el = e.currentTarget; const k = Math.round(el.scrollLeft / el.clientWidth); if (k !== i && Math.abs(el.scrollLeft - k * el.clientWidth) < 4) setI(k) }}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(i + 1) } if (e.key === 'ArrowLeft') { e.preventDefault(); go(i - 1) } }}>
        {slides.map((s, k) => {
          const on = k === i ? ' on' : ''
          const lab = `${k + 1} dari ${n}`
          if (s.kind === 'img') return (
            <div className={'sd img fit-' + (s.b.mobile_fit ?? 'cover') + on} key={s.b.id} role="group" aria-roledescription="slide" aria-label={`${lab}: ${s.b.title}`}
              style={{ ['--mx' as string]: `${s.b.mobile_pos_x ?? 50}%`, ['--my' as string]: `${s.b.mobile_pos_y ?? 50}%`, ['--mz' as string]: String(s.b.mobile_zoom ?? 1) }}>
              {s.b.image_url ? <div className="bimg"><Image src={s.b.image_url} alt={s.b.title} fill sizes="100vw" priority={k === 0} /></div> : null}
              <div className="cap" key={on}>
                <h2>{s.b.title}</h2>
                {s.b.subtitle ? <p>{s.b.subtitle}</p> : null}
                {s.b.cta_link ? <div><Link className="btn" href={s.b.cta_link}>{s.b.cta_text || 'Lihat helm'} <span className="arr" aria-hidden="true">&#8594;</span></Link></div> : null}
              </div>
            </div>
          )
          if (s.kind === 'prod') return (
            <div className={'sd prod' + on} key={s.p.id} role="group" aria-roledescription="slide" aria-label={`${lab}: ${s.p.name}`}>
              <div className="tx" key={on}>
                <span className="eyebrow">{s.p.label === 'Baru' ? 'Helm baru' : s.p.label === 'Sale' ? 'Sedang diskon' : 'Pilihan toko'}</span>
                <h2>{s.p.name}</h2>
                <div className="price"><span>{rp(s.p.price)}</span>{s.p.compare_price && s.p.compare_price > s.p.price ? <s>{rp(s.p.compare_price)}</s> : null}</div>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                  <Link className="btn" href={`/produk/${s.p.slug}`}>Lihat helm ini <span className="arr" aria-hidden="true">&#8594;</span></Link>
                  <Link className="btn g" href="/produk">Semua helm</Link>
                </div>
              </div>
              <div className="pic">{s.p.image_url ? <Image src={s.p.image_url} alt={s.p.name} fill sizes="50vw" priority={k === 0} /> : <Art category={s.p.category} />}</div>
            </div>
          )
          return (
            <div className="sd prod on" key="def" role="group" aria-roledescription="slide" aria-label="Katalog">
              <div className="tx">
                <span className="eyebrow">Toko helm</span>
                <h2>Helm untuk setiap perjalanan</h2>
                <p>Pilih model dan ukuran, bayar lewat transfer atau QRIS, lalu pesanan dikonfirmasi lewat WhatsApp.</p>
                <div><Link className="btn" href="/produk">Lihat katalog helm <span className="arr" aria-hidden="true">&#8594;</span></Link></div>
              </div>
              <div className="pic"><BigHelmet className="" /></div>
            </div>
          )
        })}
      </div>
      {n > 1 ? (
        <div className="hc" style={{ ['--hc' as string]: hc }}>
          <div className="bars" style={{ ['--dur' as string]: `${DUR}ms` }}>
            {slides.map((_, k) => (
              <button key={k} type="button" aria-label={`Ke slide ${k + 1}`} aria-current={k === i ? 'true' : undefined}
                className={k === i ? 'cur' : k < i ? 'done' : ''} onClick={() => go(k)}>
                <i key={k === i ? `c${i}` : k} onAnimationEnd={() => { if (k === i) go(i + 1) }} />
              </button>
            ))}
          </div>
          <span className="count">{String(i + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
          <button className="ib" type="button" onClick={() => setUserPaused(!userPaused)} aria-label={userPaused ? 'Putar slide otomatis' : 'Jeda slide otomatis'} aria-pressed={userPaused}>
            <svg viewBox="0 0 24 24" aria-hidden="true">{userPaused ? <path d="M7 5l12 7-12 7z" fill="currentColor" /> : <path d="M8 5v14M16 5v14" />}</svg>
          </button>
        </div>
      ) : null}
    </section>
  )
}
