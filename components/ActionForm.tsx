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
      onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); startTransition(() => act(fd)) }}>
      <PendingCtx.Provider value={pending}>
        {typeof children === 'function' ? children(st) : children}
        {hideMsg ? null : <Msg st={st} />}
      </PendingCtx.Provider>
    </form>
  )
}
