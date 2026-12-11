'use client'
import { createContext, startTransition, useActionState, useContext, useEffect, useRef } from 'react'
import type { ActionState } from '@/app/actions'

export const PendingCtx = createContext(false)
export const usePending = () => useContext(PendingCtx)

export const Msg = ({ st }: { st: ActionState }) => (
  <div aria-live="polite">{st.error ? <p className="alert" role="alert">{st.error}</p> : st.message ? <p className="ok">{st.message}</p> : null}</div>
)

type Props = {
  action: (s: ActionState, fd: FormData) => Promise<ActionState>
  children: React.ReactNode | ((st: ActionState) => React.ReactNode)
  className?: string
  style?: React.CSSProperties
  resetOnSuccess?: boolean
  onDone?: (st: ActionState) => void
  hideMsg?: boolean
}

// Foto besar dikecilkan di browser sebelum dikirim: sisi terpanjang maks 1800px, WebP/JPEG kualitas 82.
// QRIS dan logo (input bernama qris/logo) tidak diubah supaya tetap tajam dan transparan.
const SKIP = new Set(['qris', 'logo'])
async function shrink(file: File): Promise<File> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type) || file.size < 350_000) return file
  try {
    const bmp = await createImageBitmap(file)
    const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height))
    const c = document.createElement('canvas'); c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k)
    c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height)
    const webp = c.toDataURL('image/webp').startsWith('data:image/webp')
    const type = webp ? 'image/webp' : file.type === 'image/png' ? 'image/png' : 'image/jpeg'
    const blob: Blob | null = await new Promise((r) => c.toBlob(r, type, 0.82))
    if (!blob || blob.size >= file.size) return file
    return new File([blob], file.name.replace(/\.\w+$/, '') + (type === 'image/webp' ? '.webp' : type === 'image/png' ? '.png' : '.jpg'), { type })
  } catch { return file }
}
async function compressForm(fd: FormData) {
  for (const [k, v] of [...fd.entries()]) if (v instanceof File && v.size && !SKIP.has(k)) fd.set(k, await shrink(v))
  return fd
}

/** Form yang memanggil server action tanpa mengosongkan isian saat gagal (perilaku bawaan React 19 mereset form). */
export function ActionForm({ action, children, className, style, resetOnSuccess, onDone, hideMsg }: Props) {
  const [st, act, pending] = useActionState(action, {})
  const ref = useRef<HTMLFormElement>(null)
  const done = useRef(onDone); done.current = onDone
  useEffect(() => {
    if (!st.ok) return
    if (resetOnSuccess) ref.current?.reset()
    done.current?.(st)
  }, [st, resetOnSuccess])
  return (
    <form ref={ref} className={className} style={style} encType="multipart/form-data"
      onSubmit={async (e) => { e.preventDefault(); const fd = await compressForm(new FormData(e.currentTarget)); startTransition(() => act(fd)) }}>
      <PendingCtx.Provider value={pending}>
        {typeof children === 'function' ? children(st) : children}
        {hideMsg ? null : <Msg st={st} />}
      </PendingCtx.Provider>
    </form>
  )
}
