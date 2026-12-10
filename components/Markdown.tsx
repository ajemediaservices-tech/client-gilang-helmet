// Format isi artikel sederhana: baris kosong = paragraf, "## " = subjudul, "### " = sub-subjudul, "- " = daftar, [teks](url) = tautan.
function inline(t: string, key: string) {
  const out: React.ReactNode[] = []
  const re = /\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)\s]+)\)|\*\*([^*]+)\*\*/g
  let last = 0, m: RegExpExecArray | null, i = 0
  while ((m = re.exec(t))) {
    if (m.index > last) out.push(t.slice(last, m.index))
    out.push(m[1] ? <a key={key + i++} href={m[2]} {...(m[2].startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{m[1]}</a> : <strong key={key + i++}>{m[3]}</strong>)
    last = re.lastIndex
  }
  out.push(t.slice(last))
  return out
}

export function Markdown({ text }: { text: string }) {
  return <>{text.split(/\n\s*\n/).map((b, i) => {
    b = b.trim(); const k = 'b' + i
    if (b.startsWith('### ')) return <h3 key={k}>{inline(b.slice(4), k)}</h3>
    if (b.startsWith('## ')) return <h2 key={k}>{inline(b.slice(3), k)}</h2>
    const ls = b.split('\n')
    if (ls.every((l) => l.trim().startsWith('- '))) return <ul key={k}>{ls.map((l, j) => <li key={j}>{inline(l.trim().slice(2), k + j)}</li>)}</ul>
    return <p key={k}>{ls.flatMap((l, j) => (j ? [<br key={j} />, ...inline(l, k + j)] : inline(l, k + j)))}</p>
  })}</>
}
