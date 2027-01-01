'use client'
import { useState } from 'react'
import { myPass } from '../../actions'
import { F, Panel, useDo, useTop } from '@/components/admin/kit'

export default function Page() {
  const [f, setF] = useState({ old: '', now: '', again: '' }), { run, busy } = useDo(), bad = f.again && f.again !== f.now ? 'The two new passwords are not the same.' : ''
  useTop('My password')
  return <main className="pg"><div className="one1"><Panel h="Change my password"><form className="pb fs" onSubmit={async (e) => { e.preventDefault(); if (bad) return; if (await run(() => myPass(f), 'Your password is changed')) setF({ old: '', now: '', again: '' }) }}><F l="Old password" type="password" autoComplete="current-password" v={f.old} set={(old) => setF({ ...f, old })} /><F l="New password" hint="10 letters or more" type="password" autoComplete="new-password" v={f.now} set={(now) => setF({ ...f, now })} /><F l="New password again" type="password" autoComplete="new-password" v={f.again} set={(again) => setF({ ...f, again })} />{bad && <p className="bad" role="alert">{bad}</p>}<button className="b wine" type="submit" disabled={busy || !f.old || f.now.length < 10 || !!bad}>Change password</button><p className="mu">Your other phones and computers are signed out when you change it.</p></form></Panel></div></main>
}
