import type { Metadata } from 'next'
import { ActionForm } from '@/components/ActionForm'
import { SubmitButton } from '@/components/SubmitButton'
import { login } from '../actions'
import { PageHead } from '@/components/PageHead'

export const metadata: Metadata = { title: 'Masuk admin', robots: { index: false } }

export default async function Login({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const { e } = await searchParams
  return (
    <>
    <PageHead title="Masuk admin" lead="Kelola katalog helm, banner marketing, artikel, dan pesanan." crumbs={[['Admin']]} />
    <section className="band sec-l" style={{ paddingTop: 32 }}><div className="w auth"><div className="box">
      {e === 'bukan-admin' ? <p className="alert" role="alert">Akun ini belum terdaftar sebagai admin.</p> : null}
      <ActionForm action={login}>
        <div className="f"><label htmlFor="em">Email</label><input id="em" name="email" type="email" required autoComplete="username" /></div>
        <div className="f"><label htmlFor="pw">Password</label><input id="pw" name="password" type="password" required autoComplete="current-password" /></div>
        <SubmitButton className="btn wide" pending="Masuk...">Masuk</SubmitButton>
      </ActionForm>
    </div></div></section>
    </>
  )
}
