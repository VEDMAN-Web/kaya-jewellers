'use client'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { deletePhoto, savePhoto } from '../../actions'
import { Ask2, Cps, Empty, F, Help, Img, Panel, say, Sx, useDo, usePages, useTop, toOne } from '@/components/admin/kit'
import { Drop } from '@/components/admin/drop'
import { day } from '@/lib/words'

type P = { ref: string; alt: string; w: number; h: number; kb: number; at: string; use: { name: string; code: string } | null; own: boolean }
export function Photos({ rows }: { rows: P[] }) {
  const [q, setQ] = useState(''), [k, setK] = useState('All'), [ref, setRef] = useState(rows[0]?.ref || ''), [alt, setAlt] = useState<string | null>(null), { run, busy } = useDo(), go = useRouter()
  useTop('Photos')
  const list = useMemo(() => { const t = q.trim().toLowerCase(); return rows.filter((r) => (k === 'All' || (k === 'Added by you' ? r.own : !r.use)) && (!t || (r.alt + ' ' + (r.use ? r.use.name + ' ' + r.use.code : '')).toLowerCase().includes(t))) }, [rows, q, k]), [page, pager] = usePages(list, 40), p = list.find((r) => r.ref === ref) || list[0]
  return <main className="pg"><div className="ro"><Sx v={q} set={setQ} ph="Design name or code" l="Search photos" /><Cps list={['All', 'Added by you', 'Not used']} at={k} set={setK} /><Help t="All photos of the website. Add new ones here or straight on a design. Tap one to see where it is used." /></div>
    <div className="pn2"><div className="st"><Drop wide done={(r) => { say(r.length === 1 ? 'Photo added' : r.length + ' photos added'); setRef(r[0]); go.refresh() }} /><ul className="phg">{page.map((r) => <li key={r.ref}><button type="button" aria-pressed={r.ref === p?.ref} aria-label={r.alt || 'Photo'} onClick={() => { setRef(r.ref); setAlt(null); toOne() }}><Img n={r.ref} /><small>{r.use ? r.use.code || 'Page' : 'Not used'}</small></button></li>)}</ul><section className="p">{pager}</section></div>
      {p ? <Panel id="one" cls="stk" h="Photo details"><div className="pb fs"><Img className="bigp" n={p.ref} w={640} alt={p.alt} /><dl className="kv"><div><dt>Used in</dt><dd>{p.use ? p.use.name : 'Nowhere yet'}</dd></div><div><dt>Size</dt><dd>{p.w} × {p.h}</dd></div>{p.own && <><div><dt>Weight</dt><dd>{p.kb} KB</dd></div><div><dt>Added</dt><dd>{day(p.at, true)}</dd></div></>}</dl>{p.own && <><F area l="What the photo shows" v={alt ?? p.alt} set={setAlt} /><button className="b ln" type="button" disabled={busy || alt === null} onClick={() => run(() => savePhoto(p.ref, alt || ''), 'Saved')}>Save words</button></>}{p.use?.code && <Link className="b ln" href={'/admin/designs/' + p.use.code}>Open the design</Link>}{p.own && !p.use && <Ask2 t="Delete this photo" yes="Yes, delete it" go={() => run(() => deletePhoto(p.ref), 'Photo deleted')} />}</div></Panel> : <section className="p"><Empty h="No photo found" p="Try another word." /></section>}</div></main>
}
