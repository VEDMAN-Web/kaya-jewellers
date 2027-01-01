'use client'
import { useState } from 'react'
import { setReview } from '../../actions'
import { Empty, Help, Img, Tabs, useDo, usePages, useTop } from '@/components/admin/kit'

type R = { id: number; name: string; rating: number; text: string; status: string; at: string; design: string; code: string; photo: string; no: string }
const ST: Record<string, [string, string]> = { new: ['New', 'a'], shown: ['On the website', 'e'], hidden: ['Hidden', ''] }
export function Reviews({ rows }: { rows: R[] }) {
  const [tab, setTab] = useState('all'), { run, busy } = useDo(), [page, pager] = usePages(rows.filter((r) => tab === 'all' || r.status === tab), 12), avg = rows.length ? rows.reduce((t, r) => t + r.rating, 0) / rows.length : 0
  useTop('Reviews')
  return <main className="pg"><div className="ro"><Tabs at={tab} set={setTab} list={[['all', 'All', rows.length], ...Object.entries(ST).map(([k, [t]]) => [k, t, rows.filter((r) => r.status === k).length] as [string, string, number])]} /><Help t="Only people who bought a design can review it. Hide a review only when it has bad words or private details. Hiding honest low ratings is against the consumer rules in India." /><span className="sp" />{avg > 0 && <b>{avg.toFixed(1)} out of 5</b>}</div>
    <section className="p">{page.length ? <ul className="rvw">{page.map((r) => <li key={r.id}><Img n={r.photo} /><div><p className="rs1" role="img" aria-label={r.rating + ' out of 5'}>{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= r.rating ? 'f' : ''} />)}<b>{r.design}</b></p>{r.text && <p className="j">{r.text}</p>}<small>{r.name}, order {r.no}, {r.at}</small></div><div className="rvb"><span className={'ct ' + ST[r.status][1]}>{ST[r.status][0]}</span>{r.status !== 'shown' && <button className="b wine sm" type="button" disabled={busy} onClick={() => run(() => setReview(r.id, 'shown'), 'The review is on the website')}>Show it</button>}{r.status !== 'hidden' && <button className="b ln sm" type="button" disabled={busy} onClick={() => run(() => setReview(r.id, 'hidden'), 'The review is hidden')}>Hide it</button>}</div></li>)}</ul> : <Empty h="No reviews here" p="A customer can write one after the parcel is delivered." />}{pager}</section></main>
}
