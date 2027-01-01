'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Field, tel, useForm } from '@/components/shop/form'
import { newPass, sendCode, signIn, signUp } from '@/app/actions'
import { need } from '@/lib/words'

type Mode = 'in' | 'up' | 'ask' | 'code'
const KEYS: Record<Mode, string[]> = { in: ['email', 'pass'], up: ['name', 'email', 'phone', 'pass'], ask: ['email'], code: ['code', 'pass'] }
export function SignIn({ to }: { to: string }) {
  const [m, setM] = useState<Mode>('in'), f = useForm({ name: '', email: '', phone: '', pass: '', code: '' }), [busy, setBusy] = useState(false), [error, setError] = useState('')
  const turn = (x: Mode) => { setM(x); setError(''); f.reset({ ...f.v, pass: '', code: '' }) }
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setError('')
    if (f.wrong(need(f.v, KEYS[m]))) return
    setBusy(true)
    try {
      const r = await { in: signIn, up: signUp, ask: sendCode, code: newPass }[m](f.v)
      if (r.ok && m !== 'ask') return location.assign(to)
      if (r.ok) turn('code'); else if (!f.wrong(r.bad)) setError(r.error || '')
    } catch { setError('Something went wrong. Check your internet and try again.') }
    setBusy(false)
  }
  const email = <Field f={f} k="email" l="Email" type="email" autoComplete="email" />
  return <div className="sgr">{(m === 'in' || m === 'up') && <div className="dt" role="group" aria-label="Account"><button type="button" aria-pressed={m === 'in'} onClick={() => turn('in')}>Sign in</button><button type="button" aria-pressed={m === 'up'} onClick={() => turn('up')}>Create account</button></div>}
    <form className="fs" key={m} onSubmit={go} noValidate>
      {m === 'in' && <><h1 className="vh">Sign in</h1>{email}<Field f={f} k="pass" l="Password" type="password" autoComplete="current-password" /><button className="lk dk" type="button" onClick={() => turn('ask')}>Forgot password?</button></>}
      {m === 'up' && <><h1 className="vh">Create account</h1><Field f={f} k="name" l="Full name" autoComplete="name" /><div className="fr2">{email}<Field f={f} k="phone" l="Mobile number" {...tel} /></div><Field f={f} k="pass" l="Password" type="password" autoComplete="new-password" hint="At least 8 letters or numbers" /></>}
      {m === 'ask' && <><h1>Set a new password</h1><p>Type your email. We send a 6 digit code to it.</p>{email}</>}
      {m === 'code' && <><h1>Check your email</h1><p>If {f.v.email} has an account, a code is on its way. It works for 10 minutes.</p><Field f={f} k="code" l="6 digit code" inputMode="numeric" maxLength={6} autoComplete="one-time-code" /><Field f={f} k="pass" l="New password" type="password" autoComplete="new-password" /></>}
      <button className="btn wine" type="submit" disabled={busy}><span>{busy ? 'Please wait' : { in: 'Sign in', up: 'Create account', ask: 'Send the code', code: 'Save and sign in' }[m]}</span></button>{error && <p className="er" role="alert">{error}</p>}
      {m === 'up' && <p className="nt">By creating an account you accept our <Link href="/policy/terms">terms</Link> and <Link href="/policy/privacy">privacy policy</Link>.</p>}
      {(m === 'ask' || m === 'code') && <button className="lk dk" type="button" onClick={() => turn('in')}>Back to sign in</button>}
    </form></div>
}
