import type { Metadata } from 'next'
import { CheckoutForm } from './CheckoutForm'

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } }

export default function CheckoutPage() {
  return (
    <section className="w band">
      <p className="crumb">Keranjang / Checkout / Pembayaran</p>
      <h1 style={{ marginBottom: 28 }}>Checkout</h1>
      <CheckoutForm />
    </section>
  )
}
