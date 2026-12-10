'use client'
import { useFormStatus } from 'react-dom'
import { usePending } from './ActionForm'

export function SubmitButton({ children, pending, className = 'btn', confirmText, ...rest }: React.ButtonHTMLAttributes<HTMLButtonElement> & { pending?: string; confirmText?: string }) {
  const ctx = usePending()
  const { pending: fs } = useFormStatus()
  const busy = ctx || fs
  return (
    <button {...rest} type="submit" className={className} disabled={busy || rest.disabled} aria-busy={busy}
      onClick={(e) => { if (confirmText && !window.confirm(confirmText)) e.preventDefault() }}>
      {busy ? pending ?? 'Memproses...' : children}
    </button>
  )
}
