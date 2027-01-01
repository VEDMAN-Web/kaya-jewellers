'use client'
import { useState } from 'react'
import { login } from '../actions'
import { photo } from '@/lib/words'

export function Login() {
  const [id, setId] = useState(''), [pass, setPass] = useState(''), [see, setSee] = useState(false), [bad, setBad] = useState(''), [busy, setBusy] = useState(false)
  const go = async (e: React.FormEvent) => { e.preventDefault(); setBusy(true); setBad(''); try { const r = await login({ login: id, pass }); if (r.error) { setBad(r.error); setBusy(false) } else location.assign('/admin') } catch { setBad('That did not work. Check your internet and try again.'); setBusy(false) } }
  return <div className="A"><main className="lgn"><div className="lgv"><div className="fr" aria-hidden="true"><i className="tl1" /><i className="tr1" /><i className="bl1" /><i className="br1" /></div><img className="lgo" src="/logo-gold.svg" alt="Kaya Jewellery" /><div className="lga">{['arch14', 'arch13', 'arch12'].map((n) => <span key={n}><img src={photo(n, 320)} alt="" /></span>)}</div></div>
    <div className="lgf"><div><h1>Sign in to Kaya</h1><p className="mu">Use the ID and password the owner gave you. You can be signed in on many phones and computers at once.</p><form className="fs" onSubmit={go}><label className="f"><span>Your ID</span><input type="text" name="username" autoComplete="username" autoCapitalize="none" required value={id} onChange={(e) => setId(e.target.value)} /></label><label className="f"><span>Password<button className="lk" type="button" onClick={() => setSee(!see)}>{see ? 'Hide' : 'Show'}</button></span><input type={see ? 'text' : 'password'} name="password" autoComplete="current-password" required value={pass} onChange={(e) => setPass(e.target.value)} /></label>{bad && <p className="bad" role="alert">{bad}</p>}<button className="b wine big" type="submit" disabled={busy}>{busy ? 'Signing in' : 'Sign in'}</button></form><p className="mu">Forgot your password? Ask the owner to give you a new one from Staff and access.</p></div></div></main></div>
}
