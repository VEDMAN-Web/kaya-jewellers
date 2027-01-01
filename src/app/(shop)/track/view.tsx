'use client'
import { useState } from 'react'
import { Field, tel, useForm } from '@/components/shop/form'
import { Awb, Lines, stageName, Track, when } from '@/components/shop/track'
import { findOrder } from '@/app/actions'
import { need } from '@/lib/words'
import type { Order } from '@/lib/types'

export function Find() {
  const f = useForm({ no: '', phone: '' }), [o, setO] = useState<Order | null | undefined>(undefined), [busy, setBusy] = useState(false)
  const go = async (e: React.FormEvent) => { e.preventDefault(); if (f.wrong(need(f.v, ['no', 'phone']))) return; setBusy(true); try { setO(await findOrder(f.v.no, f.v.phone)) } catch { setO(null) } setBusy(false) }
  return <section className="sec ivory first"><div className="w tkw"><form className="tkf" onSubmit={go} noValidate><Field f={f} k="no" l="Order number" autoCapitalize="characters" /><Field f={f} k="phone" l="Mobile number" {...tel} /><button className="btn wine" type="submit" disabled={busy}><span>Find my order</span></button></form>
    {o === null && <p className="er" role="alert">No order matches these two. Check the number in your email, or ask us on WhatsApp.</p>}
    {o && <div className="cp"><div className="cph"><h2>{stageName(o)}</h2><p>{when(o)}</p></div><div className="cpb"><Track o={o} /><Awb o={o} /><Lines o={o} /></div></div>}</div></section>
}
