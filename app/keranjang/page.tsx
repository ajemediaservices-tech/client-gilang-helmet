import type { Metadata } from 'next'
import { CartView } from './CartView'
import { PageHead } from '@/components/PageHead'

export const metadata: Metadata = { title: 'Keranjang', robots: { index: false } }

export default function CartPage() {
  return (
    <>
      <PageHead title="Keranjang" lead="Periksa ukuran dan jumlah sebelum checkout." crumbs={[['Keranjang']]} />
      <section className="band sec-l" style={{ paddingTop: 32 }}><div className="w"><CartView /></div></section>
    </>
  )
}
