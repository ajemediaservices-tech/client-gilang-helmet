import type { Category } from '@/lib/types'

// Siluet produk sebagai pengganti foto yang belum diunggah, satu per kategori.
const PATHS: Record<Category, React.ReactNode> = {
  helm: (<><ellipse cx="104" cy="140" rx="70" ry="5" opacity=".15" /><path d="M36 118C34 70 66 30 110 30c38 0 60 30 60 70v28h-34l-8-22H76v30H44c-5 0-8-4-8-8z" /><path d="M78 100h56l6 18" fill="none" stroke="var(--ph)" strokeWidth="5" /><path d="M62 60c12-12 28-19 46-19" fill="none" stroke="var(--ph)" strokeWidth="4" opacity=".6" /></>),
  goggle: (<><rect x="14" y="66" width="172" height="8" /><rect x="38" y="46" width="56" height="46" rx="20" /><rect x="106" y="46" width="56" height="46" rx="20" /><rect x="88" y="60" width="24" height="12" /><rect x="48" y="57" width="36" height="24" rx="12" fill="var(--ph)" opacity=".4" /><rect x="116" y="57" width="36" height="24" rx="12" fill="var(--ph)" opacity=".4" /></>),
  'sarung-tangan': (<><rect x="74" y="60" width="60" height="64" rx="10" /><rect x="74" y="24" width="12" height="46" rx="6" /><rect x="89" y="14" width="12" height="54" rx="6" /><rect x="104" y="18" width="12" height="50" rx="6" /><rect x="119" y="30" width="12" height="40" rx="6" /><rect x="46" y="74" width="40" height="13" rx="6.5" transform="rotate(-38 66 80)" /><rect x="72" y="116" width="64" height="16" fill="var(--ph)" opacity=".5" /></>),
  aksesoris: (<><path d="M48 102a52 52 0 0 1 104 0z" /><path d="M142 97h42c0 9-6 13-15 13h-27z" /><circle cx="100" cy="48" r="5" fill="var(--ph)" /></>),
}

export function Art({ category }: { category: Category }) {
  return <svg viewBox="0 0 200 150" aria-hidden="true">{PATHS[category] ?? PATHS.aksesoris}</svg>
}

export function BigHelmet({ className = 'big' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 150" aria-hidden="true">
      <path d="M36 118C34 70 66 30 110 30c38 0 60 30 60 70v28h-34l-8-22H76v30H44c-5 0-8-4-8-8z" />
      <path d="M78 100h56l6 18" fill="none" stroke="#000" strokeWidth="5" />
      <path d="M62 60c12-12 28-19 46-19" fill="none" stroke="#000" strokeWidth="4" opacity=".5" />
      <path d="M60 128v14M150 128v14" stroke="#fff" strokeWidth="3" />
    </svg>
  )
}
