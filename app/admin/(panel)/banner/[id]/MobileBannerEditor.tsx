'use client'
import { useEffect, useRef, useState } from 'react'

type Init = { fit: 'cover' | 'contain'; x: number; y: number; zoom: number }

/** Pengaturan banner khusus ponsel dengan pratinjau layar ponsel.
 *  Penuhi layar: geser gambar langsung di pratinjau (jari, mouse, atau tombol panah) dan atur zoom.
 *  Muat di layar: gambar tampil utuh, judul di bawah gambar. */
export function MobileBannerEditor({ init, imageUrl, title, fileInputId }: { init: Init; imageUrl: string; title: string; fileInputId: string }) {
  const [fit, setFit] = useState(init.fit)
  const [x, setX] = useState(init.x)
  const [y, setY] = useState(init.y)
  const [zoom, setZoom] = useState(init.zoom)
  const [src, setSrc] = useState(imageUrl)
  const [dragging, setDragging] = useState(false)
  const frame = useRef<HTMLDivElement>(null)
  const last = useRef<{ x: number; y: number } | null>(null)

  // Ikuti file baru yang dipilih di input gambar banner, supaya pratinjau langsung berubah sebelum disimpan
  useEffect(() => {
    const input = document.getElementById(fileInputId) as HTMLInputElement | null
    if (!input) return
    let url = ''
    const on = () => { const f = input.files?.[0]; if (url) URL.revokeObjectURL(url); url = f ? URL.createObjectURL(f) : ''; setSrc(url || imageUrl) }
    input.addEventListener('change', on)
    return () => { input.removeEventListener('change', on); if (url) URL.revokeObjectURL(url) }
  }, [fileInputId, imageUrl])

  const clamp = (v: number) => Math.min(100, Math.max(0, v))
  const move = (dx: number, dy: number) => {
    const el = frame.current; if (!el) return
    const k = 100 / zoom
    setX((v) => clamp(v - (dx / el.clientWidth) * k))
    setY((v) => clamp(v - (dy / el.clientHeight) * k))
  }

  return (
    <fieldset className="box" style={{ marginBottom: 20 }}>
      <legend style={{ float: 'left', width: '100%' }}>Tampilan di ponsel</legend>
      <div style={{ clear: 'both' }} />
      <input type="hidden" name="mobile_fit" value={fit} />
      <input type="hidden" name="mobile_pos_x" value={Math.round(x)} />
      <input type="hidden" name="mobile_pos_y" value={Math.round(y)} />
      <input type="hidden" name="mobile_zoom" value={zoom} />
      <div className="mbe">
        <div>
          <div role="radiogroup" aria-label="Cara gambar tampil di ponsel" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
            <button type="button" className="chip" role="radio" aria-checked={fit === 'cover'} aria-pressed={fit === 'cover'} onClick={() => setFit('cover')}>Penuhi layar</button>
            <button type="button" className="chip" role="radio" aria-checked={fit === 'contain'} aria-pressed={fit === 'contain'} onClick={() => setFit('contain')}>Muat di layar (utuh)</button>
          </div>
          {fit === 'cover' ? <>
            <p className="hint" style={{ marginTop: 0 }}>Geser gambar di pratinjau untuk memilih bagian yang terlihat di ponsel. Bisa juga dengan slider atau tombol panah saat pratinjau dipilih.</p>
            <div className="f"><label htmlFor="mx">Geser kiri dan kanan <span className="note">{Math.round(x)}%</span></label><input id="mx" type="range" min={0} max={100} step={1} value={x} onChange={(e) => setX(Number(e.target.value))} /></div>
            <div className="f"><label htmlFor="my">Geser atas dan bawah <span className="note">{Math.round(y)}%</span></label><input id="my" type="range" min={0} max={100} step={1} value={y} onChange={(e) => setY(Number(e.target.value))} /></div>
            <div className="f"><label htmlFor="mz">Zoom <span className="note">{zoom.toFixed(2)}x</span></label><input id="mz" type="range" min={1} max={3} step={0.05} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} /></div>
            <button type="button" className="btn g sm" onClick={() => { setX(50); setY(50); setZoom(1) }}>Kembalikan ke tengah</button>
          </> : <p className="hint" style={{ marginTop: 0 }}>Gambar tampil utuh selebar layar ponsel. Judul dan tombol tampil di bawah gambar.</p>}
        </div>
        <div className="phone" aria-label="Pratinjau di ponsel">
          <div className="pbar" aria-hidden="true" />
          {!src ? <div className="pempty">Unggah gambar banner untuk melihat pratinjau.</div>
            : fit === 'cover' ? (
              <div ref={frame} className={'pfr pcov' + (dragging ? ' drag' : '')} tabIndex={0} role="application" aria-label="Geser gambar banner. Gunakan tombol panah untuk menggeser."
                onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); last.current = { x: e.clientX, y: e.clientY }; setDragging(true) }}
                onPointerMove={(e) => { if (!last.current) return; move(e.clientX - last.current.x, e.clientY - last.current.y); last.current = { x: e.clientX, y: e.clientY } }}
                onPointerUp={() => { last.current = null; setDragging(false) }} onPointerCancel={() => { last.current = null; setDragging(false) }}
                onKeyDown={(e) => {
                  const d = e.shiftKey ? 10 : 2
                  if (e.key === 'ArrowLeft') { e.preventDefault(); setX((v) => clamp(v - d)) }
                  if (e.key === 'ArrowRight') { e.preventDefault(); setX((v) => clamp(v + d)) }
                  if (e.key === 'ArrowUp') { e.preventDefault(); setY((v) => clamp(v - d)) }
                  if (e.key === 'ArrowDown') { e.preventDefault(); setY((v) => clamp(v + d)) }
                }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" draggable={false} style={{ objectPosition: `${x}% ${y}%`, transform: `scale(${zoom})`, transformOrigin: `${x}% ${y}%` }} />
                <div className="pcap"><b>{title || 'Judul banner'}</b></div>
              </div>
            ) : (
              <div className="pfr pcon">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" />
                <div className="pcap"><b>{title || 'Judul banner'}</b></div>
              </div>
            )}
        </div>
      </div>
    </fieldset>
  )
}
