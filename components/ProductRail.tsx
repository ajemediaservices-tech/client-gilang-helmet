'use client'
import { useEffect, useRef, useState } from 'react'

/** Rel produk geser horizontal dengan tombol sebelumnya/berikutnya dan tombol panah keyboard. */
export function ProductRail({ children, label, head }: { children: React.ReactNode; label: string; head: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const [edge, setEdge] = useState({ start: true, end: false })
  const check = () => { const el = ref.current; if (!el) return; setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 8 }) }
  useEffect(() => { check(); window.addEventListener('resize', check); return () => window.removeEventListener('resize', check) }, [])
  const go = (d: number) => { const el = ref.current; if (el) el.scrollBy({ left: d * el.clientWidth * 0.8, behavior: 'smooth' }) }
  return (
    <>
      <div className="st" data-reveal>{head}<div className="rnav">
        <button className="ib" type="button" aria-label="Sebelumnya" disabled={edge.start} onClick={() => go(-1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
        <button className="ib" type="button" aria-label="Berikutnya" disabled={edge.end} onClick={() => go(1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
      </div></div>
      <div className="rail" ref={ref} onScroll={check} tabIndex={0} role="region" aria-label={label}
        onKeyDown={(e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(1) } if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) } }}>
        {children}
      </div>
    </>
  )
}
