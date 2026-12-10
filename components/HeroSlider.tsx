'use client'
import Image from 'next/image'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { BigHelmet } from './Art'
import type { Banner } from '@/lib/types'

export function HeroSlider({ banners }: { banners: Banner[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)
  const n = Math.max(1, banners.length)
  const go = (d: number) => {
    const el = ref.current; if (!el) return
    const next = (i + d + n) % n
    el.scrollTo({ left: next * el.clientWidth, behavior: 'smooth' })
    setI(next)
  }
  return (
    <>
      <section className="hero" aria-label="Banner" aria-roledescription="carousel">
        <div className="sl" ref={ref} tabIndex={0}
          onScroll={(e) => { const el = e.currentTarget; const k = Math.round(el.scrollLeft / el.clientWidth); if (k !== i) setI(k) }}
          onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1) } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) } }}>
          {banners.length ? banners.map((b, k) => (
            <div className="sd img" key={b.id} role="group" aria-roledescription="slide" aria-label={`${k + 1} dari ${n}: ${b.title}`}>
              {b.image_url ? <Image src={b.image_url} alt="" fill sizes="100vw" priority={k === 0} /> : null}
              <div className="cap">
                <h2>{b.title}</h2>
                {b.subtitle ? <p>{b.subtitle}</p> : null}
                {b.cta_link ? <Link className="btn" href={b.cta_link}>{b.cta_text || 'Lihat produk'}</Link> : null}
              </div>
            </div>
          )) : (
            <div className="sd def" role="group" aria-roledescription="slide" aria-label="Katalog">
              <div className="tx">
                <h2>Helm dan perlengkapan berkendara</h2>
                <p>Helm, sarung tangan, goggle, dan aksesoris. Pilih ukuran, bayar lewat transfer atau QRIS, pesanan dikonfirmasi lewat WhatsApp.</p>
                <div><Link className="btn" href="/produk">Lihat katalog</Link></div>
              </div>
              <div className="pic"><BigHelmet className="" /></div>
            </div>
          )}
        </div>
        {n > 1 ? (
          <div className="sn">
            <button type="button" onClick={() => go(-1)} aria-label="Slide sebelumnya">&#8249;</button>
            <span aria-live="polite">{i + 1} / {n}</span>
            <button type="button" onClick={() => go(1)} aria-label="Slide berikutnya">&#8250;</button>
          </div>
        ) : null}
      </section>
    </>
  )
}
