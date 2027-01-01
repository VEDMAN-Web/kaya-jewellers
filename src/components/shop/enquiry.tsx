'use client'
import { useState } from 'react'
import { Frame, Ic } from '../ui'
import { sendEnquiry } from '@/app/actions'
import { need } from '@/lib/words'
import { Field, tel, useForm } from './form'

const NONE = { name: '', phone: '', shop: '', city: '', email: '', ord: '', msg: '', web: '' }
export function Enquiry({ kind }: { kind: 'trade' | 'contact' }) {
  const f = useForm(NONE), [sent, setSent] = useState(false), [busy, setBusy] = useState(false), [error, setError] = useState(''), trade = kind === 'trade'
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setError('')
    if (f.wrong(need(f.v, ['name', 'phone', ...(f.v.email ? ['email'] : [])]))) return
    setBusy(true)
    try { const r = await sendEnquiry(kind, f.v); if (r.ok) { setSent(true); f.reset(NONE) } else if (!f.wrong(r.bad)) setError(r.error || '') } catch { setError('We could not send this. Check your internet and try again.') }
    setBusy(false)
  }
  return <form className="form rv" onSubmit={go} noValidate><Frame />{sent ? <div className="thx"><span className="okc"><Ic n="tick" /></span><h2>We have your message</h2><p>We reply within one working day, by phone or email.</p><button className="lk dk" type="button" onClick={() => setSent(false)}>Send another</button></div>
    : <><h2>{trade ? 'Wholesale enquiry' : 'Send us a message'}</h2><div className="fr2"><Field f={f} k="name" l="Your name" autoComplete="name" /><Field f={f} k="phone" l="Mobile number" {...tel} /></div><div className="fr2">{trade ? <><Field f={f} k="shop" l="Shop name" /><Field f={f} k="city" l="City" /></> : <><Field f={f} k="email" l="Email" autoComplete="email" inputMode="email" /><Field f={f} k="ord" l="Order number, if any" /></>}</div>
      <label><span>{trade ? 'Design codes and quantity' : 'Message'}</span><textarea placeholder={trade ? 'KJ-N03, 12 pieces' : 'Write your question here'} value={f.v.msg} onChange={(e) => f.set('msg', e.target.value)} /></label><input className="vh" tabIndex={-1} autoComplete="off" aria-hidden="true" value={f.v.web} onChange={(e) => f.set('web', e.target.value)} />
      <button className="btn gold" type="submit" disabled={busy}><span>{busy ? 'Sending' : trade ? 'Send enquiry' : 'Send message'}</span></button>{error && <p className="er" role="alert">{error}</p>}</>}</form>
}
