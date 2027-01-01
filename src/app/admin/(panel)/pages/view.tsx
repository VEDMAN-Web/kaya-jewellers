'use client'
import { useState } from 'react'
import { saveSettings } from '../../actions'
import { Empty, F, Help, I, move, Mv, Panel, Tabs, useEdit } from '@/components/admin/kit'
import type { QA, Settings } from '@/lib/types'

type V = Pick<Settings, 'pages' | 'faq' | 'policies'>
/** A list of two boxes that fold open: a question with its answer, or a heading with its text. */
function Folds({ list, set, one, two }: { list: QA[]; set: (l: QA[]) => void; one: string; two: string }) {
  const [o, setO] = useState(0), put = (i: number, j: number, t: string) => set(list.map((x, n) => (n === i ? (j ? [x[0], t] : [t, x[1]]) : x)))
  return list.length ? <ul className="pb qs">{list.map((x, i) => <li key={i} className={o === i ? 'open' : ''}><div className="qh"><Mv i={i} n={list.length} go={(d) => { set(move(list, i, d)); setO(-1) }} /><button className="sn" type="button" aria-expanded={o === i} onClick={() => setO(o === i ? -1 : i)}>{x[0] || 'New one'}</button><button className="ib" type="button" aria-label={'Delete ' + x[0]} onClick={() => set(list.filter((_, n) => n !== i))}><I n="bin" /></button></div><div className="fold"><div><F l={one} v={x[0]} set={(t) => put(i, 0, t)} /><F area l={two} v={x[1]} set={(t) => put(i, 1, t)} /></div></div></li>)}</ul> : <Empty h="Nothing here yet" p="Add one if customers keep asking you the same thing." />
}
export function Pages(first: V) {
  const [v, put] = useEdit('Pages and policies', first, (x) => saveSettings({ pages: x.pages, faq: x.faq, policies: x.policies })), [k, setK] = useState('home')
  const words = k === 'wholesale' || k === 'about' || k === 'contact' ? k : null, ask = k === 'home' || k === 'product' || k === 'wholesale' ? k : null, pi = v.policies.findIndex((p) => p.slug === k), pol = v.policies[pi]
  const setQ = (l: QA[]) => put((o) => ({ ...o, faq: { ...o.faq, [ask!]: l } })), setP = (l: QA[]) => put((o) => ({ ...o, policies: o.policies.map((p, i) => (i === pi ? { ...p, s: l.map(([h, t]) => ({ h, p: t })) } : p)) }))
  const plus = (f: () => void, t: string) => <button className="b ln sm" type="button" onClick={f}><I n="plus" />{t}</button>
  return <main className="pg"><Tabs at={k} set={setK} list={[['home', 'Home questions'], ['product', 'Product questions'], ['wholesale', 'Wholesale'], ['about', 'About'], ['contact', 'Contact'], ...v.policies.map((p) => [p.slug, p.t] as [string, string])]} />
    <div className={words && ask ? 'pn2 ev' : 'one1'}>{words && <Panel h="Top of the page" help="The words you type here are the first thing people read on that page."><div className="pb fs"><F l="Heading" v={v.pages[words].h} set={(h) => put((o) => ({ ...o, pages: { ...o.pages, [words]: { ...o.pages[words], h } } }))} /><F area t3 l="Text" v={v.pages[words].p} set={(p) => put((o) => ({ ...o, pages: { ...o.pages, [words]: { ...o.pages[words], p } } }))} /><div className="pgp"><b>{v.pages[words].h}</b><p className="j">{v.pages[words].p}</p></div></div></Panel>}
      {ask && <Panel key={k} h="Questions on this page" help="Questions and answers also help Google understand you. Tap a question to change it." hr={!!words} right={plus(() => setQ([['', ''], ...v.faq[ask]]), 'Add question')}><Folds list={v.faq[ask]} set={setQ} one="Question" two="Answer" /></Panel>}
      {pol && <Panel key={k} h={pol.t} right={<>{plus(() => setP([...pol.s.map((x) => [x.h, x.p] as QA), ['', '']]), 'Add a part')}<a className="lk" href={'/policy/' + pol.slug} target="_blank">See it</a></>}><Folds list={pol.s.map((x) => [x.h, x.p])} set={setP} one="Heading" two="Text" />{pol.slug === 'returns' && <p className="pb mu">Indian law still asks a seller to fix a damaged or wrong piece, so please keep that part. <Help t="Ask your lawyer or accountant to read the final words once before you start selling." /></p>}</Panel>}</div></main>
}
