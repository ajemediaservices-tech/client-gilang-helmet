import Link from 'next/link'

/** Kepala halaman dalam: pita merah dengan jejak navigasi, judul besar, dan kalimat pembuka. */
export function PageHead({ title, lead, crumbs = [] }: { title: string; lead?: string; crumbs?: [string, string?][] }) {
  return (
    <section className="ph-head sec-d">
      <div className="w">
        <p className="crumb"><Link href="/">Beranda</Link>{crumbs.map(([l, h]) => <span key={l}> / {h ? <Link href={h}>{l}</Link> : l}</span>)}</p>
        <h1>{title}</h1>
        {lead ? <p className="lead">{lead}</p> : null}
      </div>
    </section>
  )
}
