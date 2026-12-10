'use client'
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { Category } from '@/lib/types'

// Keranjang disimpan di browser pembeli. Harga di sini hanya untuk tampilan: total sebenarnya dihitung ulang database saat checkout.
export type CartLine = { productId: string; slug: string; name: string; price: number; image: string; category: Category; size: string; qty: number; stock: number }
type Ctx = {
  lines: CartLine[]; ready: boolean; count: number; subtotal: number; note: string
  add: (l: Omit<CartLine, 'qty'>, qty: number) => number
  setQty: (i: number, qty: number) => void
  remove: (i: number) => void
  setNote: (s: string) => void
  clear: () => void
}
const CartCtx = createContext<Ctx | null>(null)
const KEY = 'tokohelm_cart_v1'

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([])
  const [note, setNote] = useState('')
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(KEY) || '{}')
      if (Array.isArray(s.lines)) setLines(s.lines)
      if (typeof s.note === 'string') setNote(s.note)
    } catch {}
    setReady(true)
  }, [])
  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(KEY, JSON.stringify({ lines, note })) } catch {}
  }, [lines, note, ready])

  const add = useCallback((l: Omit<CartLine, 'qty'>, qty: number) => {
    let final = 0
    setLines((prev) => {
      const i = prev.findIndex((x) => x.productId === l.productId && x.size === l.size)
      const cur = i >= 0 ? prev[i].qty : 0
      final = Math.min(l.stock, cur + qty)
      if (i >= 0) return prev.map((x, j) => (j === i ? { ...x, ...l, qty: final } : x))
      return [...prev, { ...l, qty: final }]
    })
    return final
  }, [])
  const setQty = useCallback((i: number, qty: number) => setLines((p) => p.map((x, j) => (j === i ? { ...x, qty: Math.max(1, Math.min(x.stock, qty)) } : x))), [])
  const remove = useCallback((i: number) => setLines((p) => p.filter((_, j) => j !== i)), [])
  const clear = useCallback(() => { setLines([]); setNote('') }, [])

  const value = useMemo<Ctx>(() => ({
    lines, ready, note, setNote, add, setQty, remove, clear,
    count: lines.reduce((a, l) => a + l.qty, 0),
    subtotal: lines.reduce((a, l) => a + l.price * l.qty, 0),
  }), [lines, ready, note, add, setQty, remove, clear])
  return <CartCtx.Provider value={value}>{children}</CartCtx.Provider>
}

export function useCart() {
  const c = useContext(CartCtx)
  if (!c) throw new Error('useCart harus di dalam CartProvider')
  return c
}
