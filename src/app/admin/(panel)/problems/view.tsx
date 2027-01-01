'use client'
import Link from 'next/link'
import { useState } from 'react'
import { setProblem } from '../../actions'
import { Empty, F, Help, I, Panel, Tabs, useDo, useTop, toOne } from '@/components/admin/kit'
import { inr, photo } from '@/lib/words'

type P = { id: number; kind: string; text: string; photos: string[]; status: string; reply: string; at: string; no: string; name: string; phone: string; total: number; items: string[] }
const ST: Record<string, [string, string]> = { new: ['New', 'a'], replace: ['Sending the right piece', 'n'], refund: ['Returning the amount', 'g'], closed: ['Closed', 'e'] }
export function Problems({ rows }: { rows: P[] }) {
  const [tab, setTab] = useState('new'), [id, setId] = useState(rows[0]?.id || 0), [say, setSay] = useState<Record<number, string>>({}), { run, busy } = useDo()
  useTop('Problems')
  const list = rows.filter((r) => tab === 'all' || (tab === 'new' ? r.status === 'new' : r.status !== 'new')), p = list.find((r) => r.id === id) || list[0], put = (s: string, ok: string) => run(() => setProblem(p.id, s, say[p.id] ?? p.reply), ok)
  return <main className="pg"><div className="ro"><Tabs at={tab} set={setTab} list={[['new', 'New', rows.filter((r) => r.status === 'new').length], ['old', 'Answered', rows.filter((r) => r.status !== 'new').length], ['all', 'All', rows.length]]} /><Help t="Customers can report a damaged or wrong piece with photos. Look at the photos, then choose what to do. The customer gets a mail with your answer." /></div>
    {p ? <div className="pn2 wd"><div className="st">{list.slice(0, 60).map((r) => <button key={r.id} type="button" className={'p prb' + (r.id === p.id ? ' on' : '')} onClick={() => { setId(r.id); toOne() }}><span><b>{r.kind}</b><small>{r.name}, order {r.no}, {r.at}</small></span><span className={'ct ' + ST[r.status][1]}>{ST[r.status][0]}</span></button>)}</div>
      <Panel id="one" cls="stk" h={p.kind} right={<Link className="lk" href={'/admin/orders/' + p.no}>Order {p.no}</Link>}><div className="pb fs"><p className="j">{p.text || 'No words were written.'}</p>{p.photos.length > 0 && <div className="fvr big1">{p.photos.map((g) => <a key={g} href={photo(g, 960)} target="_blank"><img src={photo(g, 320)} alt="Photo from the customer" loading="lazy" /></a>)}</div>}<dl className="kv"><div><dt>Customer</dt><dd>{p.name}</dd></div><div><dt>Order</dt><dd>{p.items.join(', ')}</dd></div><div><dt>Total</dt><dd>{inr(p.total)}</dd></div></dl><F area l="Your answer" v={say[p.id] ?? p.reply} set={(x) => setSay({ ...say, [p.id]: x })} placeholder="This goes to the customer by mail" /><button className="b wine" type="button" disabled={busy} onClick={() => put('replace', 'Saved. The customer is told')}>Send the right piece</button><div className="f2"><button className="b ln" type="button" disabled={busy} onClick={() => put('refund', 'Saved. Send the amount from the order page')}>Return the amount</button><button className="b ln" type="button" disabled={busy} onClick={() => put('closed', 'Closed')}>Close</button></div><a className="b gold" target="_blank" rel="noopener" href={`https://wa.me/91${p.phone}?text=${encodeURIComponent(`Namaste ${p.name.split(' ')[0]}, this is Kaya Jewellery. We got your message about order ${p.no}.`)}`}><I n="chat" />Talk on WhatsApp</a></div></Panel></div> : <section className="p"><Empty h="No problems" p="If a customer reports a damaged or wrong piece, it shows here." /></section>}
  </main>
}
