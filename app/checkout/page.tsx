import type { Metadata } from 'next'
import { CheckoutForm } from './CheckoutForm'
import { PageHead } from '@/components/PageHead'

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } }

export default function CheckoutPage() {
  return (
    <>
      <PageHead title="Checkout" lead="Isi data pengiriman dan pilih cara bayar. Ongkos kirim dikonfirmasi admin lewat WhatsApp." crumbs={[['Keranjang', '/keranjang'], ['Checkout']]} />
      <section className="band sec-l" style={{ paddingTop: 32 }}><div className="w"><CheckoutForm /></div></section>
    </>
  )
}
