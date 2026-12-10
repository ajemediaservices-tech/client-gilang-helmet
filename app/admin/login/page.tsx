import type { Metadata } from 'next'
import { ActionForm } from '@/components/ActionForm'
import { SubmitButton } from '@/components/SubmitButton'
import { login } from '../actions'

export const metadata: Metadata = { title: 'Masuk admin', robots: { index: false } }

export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams
  return (
    <section className="w band" style={{ maxWidth: 460 }}>
      <h1>Masuk admin</h1>
      <p className="note" style={{ margin: '10px 0 24px' }}>Kelola katalog produk, banner marketing, artikel blog, dan pesanan.</p>
      {e === 'bukan-admin' ? <p className="alert" role="alert">Akun ini belum terdaftar sebagai admin.</p> : null}
      <ActionForm action={login}>
        <div className="f"><label htmlFor="em">Email</label><input id="em" name="email" type="email" required autoComplete="username" /></div>
        <div className="f"><label htmlFor="pw">Password</label><input id="pw" name="password" type="password" required autoComplete="current-password" /></div>
        <SubmitButton className="btn wide" pending="Masuk...">Masuk</SubmitButton>
      </ActionForm>
    </section>
  )
}
