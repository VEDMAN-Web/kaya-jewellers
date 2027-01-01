'use client'
import { useRouter } from 'next/navigation'
import { useRef, useState } from 'react'
import { Ic, Pic } from '@/components/ui'
import { change, price } from '@/components/shop/store'
import { cancelOrder, sendProblem, sendReview } from '@/app/actions'
import type { Item } from '@/lib/types'

export function Again({ items }: { items: Item[] }) {
  const go = useRouter(), list = items.filter((i) => i.slug)
  if (!list.length) return null
  return <button className="btn wine" type="button" onClick={async () => { change((s) => ({ cart: [...s.cart.filter((l) => !list.some((i) => i.code === l.c)), ...list.map((i) => ({ c: i.code, n: i.qty, slug: i.slug!, name: i.name, photo: i.photo, price: i.price, mrp: null, stock: i.qty, set: '' }))], bump: s.bump + 1 })); await price(); go.push('/cart') }}><span>Buy again</span></button>
}
export function Cancel({ no, k }: { no: string; k: string }) {
  const go = useRouter(), [sure, setSure] = useState(false), [error, setError] = useState('')
  return <p className="nt">Changed your mind? A cash on delivery order can be cancelled until it is packed. {sure ? <><button className="lk dk" type="button" onClick={async () => { const r = await cancelOrder(no, k); if (r.error) setError(r.error); go.refresh() }}>Yes, cancel it</button> <button className="lk dk" type="button" onClick={() => setSure(false)}>No, keep it</button></> : <button className="lk dk" type="button" onClick={() => setSure(true)}>Cancel this order</button>}{error && <b className="er"> {error}</b>}</p>
}
export function Review({ no, k, items }: { no: string; k: string; items: Item[] }) {
  const open = items.filter((i) => i.slug && !i.reviewed), [at, setAt] = useState(open[0]?.code || ''), [n, setN] = useState(0), [t, setT] = useState(''), [done, setDone] = useState<string[]>([]), [busy, setBusy] = useState(false), left = open.filter((i) => !done.includes(i.code))
  const send = async () => { setBusy(true); const r = await sendReview(no, k, at, n, t); setBusy(false); if (r.ok) { const d = [...done, at]; setDone(d); setN(0); setT(''); setAt(open.find((i) => !d.includes(i.code))?.code || '') } }
  return <section className="cp"><div className="cph"><h2>Write a review</h2></div><div className="cpb">{done.length > 0 && <p className="okt">Thank you. Your review shows on the website after a quick check.</p>}{!left.length && !done.length && <p>You have reviewed every piece in this order.</p>}
    {left.length > 0 && <>{left.length > 1 && <div className="rvp" role="radiogroup" aria-label="Which piece">{left.map((i) => <button key={i.code} type="button" role="radio" aria-checked={at === i.code} aria-label={i.name} onClick={() => setAt(i.code)}><Pic n={i.photo} sizes="52px" /></button>)}</div>}<b>{left.find((i) => i.code === at)?.name}</b>
      <div className="stb" role="group" aria-label="Your rating">{[1, 2, 3, 4, 5].map((x) => <button key={x} type="button" aria-label={x + (x === 1 ? ' star' : ' stars')} aria-pressed={x <= n} onClick={() => setN(x)}><Ic n="star" /></button>)}</div><label><span className="vh">Your review</span><textarea maxLength={1000} placeholder="How does it look when you wear it?" value={t} onChange={(e) => setT(e.target.value)} /></label><button className="btn line dk" type="button" disabled={!n || busy} onClick={send}><span>Send review</span></button></>}</div></section>
}
export function Problem({ no, k, hours }: { no: string; k: string; hours: number }) {
  const [kind, setKind] = useState(''), [files, setFiles] = useState<File[]>([]), [state, setState] = useState(''), [error, setError] = useState(''), text = useRef<HTMLTextAreaElement>(null)
  const send = async () => {
    setState('busy'); setError('')
    const d = new FormData(); d.set('no', no); d.set('k', k); d.set('kind', kind); d.set('text', text.current?.value || ''); files.forEach((f) => d.append('photos', f))
    try { const r = await sendProblem(d); if (r.ok) return setState('done'); setError(r.error || '') } catch { setError('We could not send this. Try smaller photos, or call us.') }
    setState('')
  }
  return <section className="cp"><div className="cph"><h2>Report a problem</h2></div><div className="cpb">{state === 'done' ? <p className="okt">We have your report and reply within one working day.</p> : <><div className="chips" role="group" aria-label="What is wrong">{['Damaged', 'Wrong piece', 'Something missing'].map((t) => <button key={t} className="chip" type="button" aria-pressed={kind === t} onClick={() => setKind(t)}>{t}</button>)}</div><label><span className="vh">What happened</span><textarea ref={text} maxLength={1000} placeholder="Tell us what happened" /></label><div className="pbf"><label className="upl"><Ic n="cam" /><span>{files.length ? files.length + (files.length === 1 ? ' photo' : ' photos') : 'Add photos'}</span><input className="vh" type="file" accept="image/*" multiple onChange={(e) => setFiles([...(e.target.files || [])].slice(0, 4))} /></label><button className="btn line dk" type="button" disabled={!kind || state === 'busy'} onClick={send}><span>{state === 'busy' ? 'Sending' : 'Send report'}</span></button></div>{error && <p className="er" role="alert">{error}</p>}<p className="nt">For a damaged or wrong piece, within {hours} hours of delivery.</p></>}</div></section>
}
