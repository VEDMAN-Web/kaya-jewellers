'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { inr, photo } from '@/lib/words'

export const I = ({ n, s = true }: { n: string; s?: boolean }) => <i className={'ic i-' + n + (s ? ' s' : '')} aria-hidden="true" />
export const Img = ({ n, alt = '', w = 320, className }: { n?: string; alt?: string; w?: number; className?: string }) => (n ? <img src={photo(n, w)} alt={alt} className={className} loading="lazy" decoding="async" /> : <span className="noi" aria-hidden="true" />)
export const num = (n: number) => Math.round(n).toLocaleString('en-IN')
export const money = (n: number) => (n >= 1e5 ? '₹' + (n / 1e5).toFixed(2) + ' lakh' : inr(n))

// The bar at the top: title, back button, Save and its state
type Bar = { title: string; back?: [string, string]; save?: () => Promise<unknown>; dirty?: boolean; busy?: boolean; extra?: ReactNode }
let bar: Bar = { title: '' }, toast = { t: '', on: false, bad: false }
const subs = new Set<() => void>(), ring = () => subs.forEach((f) => f()), on = (f: () => void) => { subs.add(f); return () => { subs.delete(f) } }
export const useBar = () => useSyncExternalStore(on, () => bar, () => bar)
export const useToast = () => useSyncExternalStore(on, () => toast, () => toast)
export const setBar = (b: Partial<Bar>) => { bar = { ...bar, ...b }; ring() }
let tt: ReturnType<typeof setTimeout>
export function say(t: string, bad = false) { clearTimeout(tt); toast = { t, on: true, bad }; ring(); tt = setTimeout(() => { toast = { ...toast, on: false }; ring() }, bad ? 5200 : 2600) }
export function useTop(title: string, o: Omit<Bar, 'title'> = {}) {
  const r = useRef(o.save); r.current = o.save
  useLayoutEffect(() => { bar = { title, back: o.back, extra: o.extra, dirty: o.dirty, save: o.save ? () => r.current!() : undefined }; ring() }, [title, o.dirty, !!o.save]) // eslint-disable-line
  useEffect(() => { const stop = (e: BeforeUnloadEvent) => { if (o.dirty) e.preventDefault() }; addEventListener('beforeunload', stop); return () => removeEventListener('beforeunload', stop) }, [o.dirty])
}
type Res = { error?: string } | void | undefined | null
/** Runs a change on the server and says how it went. */
export function useDo() {
  const go = useRouter(), [busy, setBusy] = useState(false)
  const run = async (f: () => Promise<Res>, ok: string) => { setBusy(true); try { const r = await f(); if (r && r.error) { say(r.error, true); return false } say(ok); go.refresh(); return true } catch { say('That did not work. Check your internet and try again.', true); return false } finally { setBusy(false) } }
  return { run, busy }
}
/** A copy of saved data that can be changed, with Save at the top of the screen. */
export function useEdit<T>(title: string, first: T, save: (v: T) => Promise<Res>, done = 'Saved. The website is updated', more: Omit<Bar, 'title' | 'save' | 'dirty'> = {}) {
  const [v, setV] = useState(first), [dirty, setDirty] = useState(false), { run } = useDo(), src = JSON.stringify(first), last = useRef(src)
  useEffect(() => { if (last.current !== src) { last.current = src; if (!dirty) setV(first) } }, [src]) // eslint-disable-line
  const put = (x: Partial<T> | ((o: T) => T)) => { setV((o) => (typeof x === 'function' ? (x as (o: T) => T)(o) : { ...o, ...x })); setDirty(true) }
  useTop(title, { ...more, dirty, save: async () => { if (await run(() => save(v), done)) setDirty(false) } })
  return [v, put, dirty] as const
}

export function Help({ t, r }: { t: string; r?: boolean }) {
  const [o, setO] = useState(false), b = useRef<HTMLSpanElement>(null)
  useEffect(() => { if (!o) return; const f = (e: Event) => { if (!b.current?.contains(e.target as Node)) setO(false) }; addEventListener('pointerdown', f); return () => removeEventListener('pointerdown', f) }, [o])
  return <span className="hpw" ref={b}><button className="hp" type="button" aria-label="What is this?" aria-expanded={o} onClick={() => setO(!o)}>i</button><span className={'hb' + (r ? ' r' : '') + (o ? ' open' : '')} role="note">{t}</span></span>
}
export const Panel = ({ h, help, hr, right, children, cls = '', id }: { h?: ReactNode; help?: string; hr?: boolean; right?: ReactNode; children?: ReactNode; cls?: string; id?: string }) => <section id={id} className={'p ' + cls}>{h && <div className="ph"><h2>{h}</h2>{help && <Help t={help} r={hr} />}{right && <><span className="sp" />{right}</>}</div>}{children}</section>
export const Seg = <T extends string>({ list, at, set, label, sm }: { list: [T, ReactNode][]; at: T; set: (v: T) => void; label: string; sm?: boolean }) => <div className={'seg' + (sm ? ' sm' : '')} role="group" aria-label={label}>{list.map(([k, t]) => <button key={k} type="button" aria-pressed={k === at} onClick={() => set(k)}>{t}</button>)}</div>
export const Cps = ({ list, at, set }: { list: string[]; at: string; set: (v: string) => void }) => <div className="cps">{list.map((t) => <button key={t} className="cp" type="button" aria-pressed={t === at} onClick={() => set(t)}>{t}</button>)}</div>
export const Tabs = ({ list, at, set }: { list: [string, string, number?][]; at: string; set: (v: string) => void }) => <div className="tabs" role="group">{list.map(([k, t, n]) => <button key={k} type="button" aria-pressed={k === at} onClick={() => set(k)}>{t}{n !== undefined && <em>{n}</em>}</button>)}</div>
export const Tg = ({ on, set, l, off }: { on: boolean; set: () => void; l: string; off?: boolean }) => <button className="tg" type="button" role="switch" aria-label={l} aria-checked={on} disabled={off} onClick={(e) => { e.stopPropagation(); set() }} />
export const Cb = ({ on, set, l }: { on: boolean; set: () => void; l: string }) => <button className="cb" type="button" role="checkbox" aria-label={l} aria-checked={on} onClick={(e) => { e.stopPropagation(); set() }} />
export const Sx = ({ v, set, ph, l }: { v: string; set: (v: string) => void; ph: string; l: string }) => <label className="sx w1"><I n="look" /><span className="vh">{l}</span><input type="search" placeholder={ph} value={v} onChange={(e) => set(e.target.value)} /></label>
export const Empty = ({ h, p }: { h: string; p: string }) => <div className="em"><b>{h}</b><p>{p}</p></div>
export function F({ l, v, set, hint, area, t3, ...more }: { l: string; v: string | number; set: (v: string) => void; hint?: string; area?: boolean; t3?: boolean; type?: string; placeholder?: string; inputMode?: 'numeric' | 'email' | 'tel'; maxLength?: number; autoComplete?: string; readOnly?: boolean }) {
  return <label className="f"><span>{l}{hint && <small>{hint}</small>}</span>{area ? <textarea className={t3 ? 't3' : ''} value={v} onChange={(e) => set(e.target.value)} {...(more as object)} /> : <input type="text" value={v} onChange={(e) => set(e.target.value)} {...more} />}</label>
}
export const Rs = ({ l, v, set, ph }: { l: string; v: string; set: (v: string) => void; ph?: string }) => <label className="f"><span>{l}</span><span className="rs"><input inputMode="numeric" placeholder={ph} value={v} onChange={(e) => set(e.target.value.replace(/\D/g, '').slice(0, 7))} /></span></label>
export const Sel = ({ l, v, set, list }: { l: string; v: string; set: (v: string) => void; list: string[] }) => <label className="f"><span>{l}</span><select value={v} onChange={(e) => set(e.target.value)}>{!list.includes(v) && <option>{v}</option>}{list.map((x) => <option key={x}>{x}</option>)}</select></label>
export const Mv = ({ i, n, go }: { i: number; n: number; go: (d: number) => void }) => <span className="mv"><button type="button" aria-label="Move up" disabled={!i} onClick={() => go(-1)}><I n="up" /></button><button type="button" aria-label="Move down" disabled={i === n - 1} onClick={() => go(1)}><I n="dn" /></button></span>
export const move = <T,>(l: T[], i: number, d: number) => { const a = [...l];[a[i], a[i + d]] = [a[i + d], a[i]]; return a }
export function usePages<T>(list: T[], size = 20) {
  const [p, setP] = useState(0), n = Math.max(1, Math.ceil(list.length / size)), at = Math.min(p, n - 1), from = Math.max(0, Math.min(at - 2, n - 5))
  const bar = <div className="pz"><span>{list.length ? `${at * size + 1} to ${Math.min(list.length, (at + 1) * size)} of ${num(list.length)}` : 'Nothing to show'}</span>{n > 1 && <div><button type="button" disabled={!at} onClick={() => setP(at - 1)}>Back</button>{Array.from({ length: Math.min(5, n) }, (_, i) => from + i).map((i) => <button key={i} type="button" aria-pressed={i === at} aria-label={'Page ' + (i + 1)} onClick={() => setP(i)}>{i + 1}</button>)}<button type="button" disabled={at === n - 1} onClick={() => setP(at + 1)}>Next</button></div>}</div>
  return [list.slice(at * size, (at + 1) * size), bar] as const
}
export const PERIODS: [string, string][] = [['1', 'Today'], ['7', '7 days'], ['28', '28 days'], ['90', '90 days']]
export function Days({ at, base }: { at: string; base: string }) {
  return <div className="seg" role="group" aria-label="Choose the days">{PERIODS.map(([k, t]) => <Link key={k} href={base + '?d=' + k} aria-current={k === at ? 'true' : undefined} scroll={false}>{t}</Link>)}</div>
}
export const Bars = ({ list, cls = '' }: { list: { t: string; v: string; s?: string; w: number }[]; cls?: string }) => (list.length ? <ul className={'pb br ' + cls}>{list.map((x) => <li key={x.t}><b>{x.t}</b><span>{x.v}{x.s && <small>{x.s}</small>}</span><i><u style={{ width: Math.max(1, x.w) + '%' }} /></i></li>)}</ul> : <Empty h="Nothing to show yet" p="This fills up as people visit the website." />)
/** The city list is free as long as this link stays on every page that uses it. */
export const CityBy = () => <p className="pb cby"><a href="https://db-ip.com" target="_blank" rel="noopener">IP Geolocation by DB-IP</a></p>
export const share = (rows: { t: string; n: number }[]) => { const mx = Math.max(1, ...rows.map((r) => r.n)), all = rows.reduce((t, r) => t + r.n, 0) || 1; return rows.map((r) => ({ t: r.t, v: num(r.n), s: Math.round((r.n / all) * 100) + '%', w: (r.n / mx) * 100 })) }

const path = (a: number[], top: number, w: number, h: number) => a.map((v, i) => (i ? 'L' : 'M') + ((a.length > 1 ? i / (a.length - 1) : 0) * w).toFixed(1) + ' ' + (h - (v / top) * h).toFixed(1)).join(' ')
export const Spark = ({ a }: { a: number[] }) => <svg viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><path d={path(a, Math.max(1, ...a) * 1.1, 100, 26)} /></svg>
export type Measure = { t: string; a: number[]; b: number[]; rupee?: boolean }
export const Delta = ({ a, b }: { a: number; b: number }) => { if (!b) return null; const d = Math.round((a / b - 1) * 100); return <small className={d > 0 ? 'up' : d < 0 ? 'dn' : ''}>{d > 0 ? '▲ ' : d < 0 ? '▼ ' : ''}{Math.abs(d)}%</small> }
/** One line for these days, a dotted one for the days before. Move over it to read a day. */
export function Chart({ m, labels, before, name }: { m: Measure; labels: string[]; before: string[]; name: string }) {
  const box = useRef<HTMLDivElement>(null), [at, setAt] = useState(-1), N = labels.length, raw = Math.max(4, ...m.a, ...m.b), step = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 5000, 10000, 20000, 25000, 50000, 100000, 200000, 500000].find((x) => raw / x <= 4) || 1e6, top = step * Math.ceil(raw / step), k = Math.min(N, 7), f = (v: number) => (m.rupee ? inr(v) : num(v)), x = N > 1 ? (at / (N - 1)) * 100 : 0
  const ax = (v: number) => (m.rupee ? (v >= 1e5 ? '₹' + v / 1e5 + 'L' : v >= 1e3 ? '₹' + v / 1e3 + 'k' : '₹' + v) : num(v)), line = path(m.a, top, 1000, 200)
  useEffect(() => { const f = (e: Event) => { if (!box.current?.contains(e.target as Node)) setAt(-1) }; addEventListener('pointerdown', f); return () => removeEventListener('pointerdown', f) }, [])
  const move = (e: React.PointerEvent) => { const r = e.currentTarget.getBoundingClientRect(); setAt(Math.max(0, Math.min(N - 1, Math.round(((e.clientX - r.left) / r.width) * (N - 1))))) }
  return <><div className="ch" onPointerMove={move} onPointerDown={move} ref={box} onPointerLeave={(e) => e.pointerType === 'mouse' && setAt(-1)}>{Array.from({ length: Math.round(top / step) + 1 }, (_, i) => <div key={i} className="gy" style={{ bottom: ((i * step) / top) * 100 + '%' }}><span>{ax(i * step)}</span></div>)}<svg viewBox="0 0 1000 200" preserveAspectRatio="none" role="img" aria-label={`${m.t}, ${name}, total ${f(m.a.reduce((a, b) => a + b, 0))}`}><path className="ar" d={line + ' L1000 200 L0 200 Z'} /><path className="l0" d={path(m.b, top, 1000, 200)} /><path className="l1" d={line} /></svg>{at > -1 && <><div className="hv" style={{ left: x + '%', '--y': 100 - (m.a[at] / top) * 100 + '%' }} /><div className={'tp' + (x > 62 ? ' l' : '')} style={{ left: x + '%' }}><b>{f(m.a[at])}</b><span>{labels[at]}, {m.t.toLowerCase()}</span><span>{f(m.b[at])} {before[at]}</span></div></>}</div>
    <div className="gx">{Array.from({ length: k }, (_, i) => <span key={i}>{labels[Math.round((i * (N - 1)) / Math.max(1, k - 1))]}</span>)}</div><div className="pb key"><span>{name}</span><span className="k0">The same number of days before</span></div></>
}
/** A row that opens a page when it is clicked, and with the Enter key. */
export function Row({ to, children, on }: { to?: string; children: ReactNode; on?: boolean }) {
  const go = useRouter()
  return <tr className={on ? 'on' : ''} tabIndex={to ? 0 : undefined} onClick={() => to && go.push(to)} onKeyDown={(e) => to && e.key === 'Enter' && e.target === e.currentTarget && go.push(to)}>{children}</tr>
}
export function Ask2({ t, yes, go, cls = 'b ln' }: { t: ReactNode; yes: string; go: () => void; cls?: string }) {
  const [o, setO] = useState(false)
  return o ? <span className="ask2"><button className="b wine sm" type="button" onClick={() => { setO(false); go() }}>{yes}</button><button className="b ln sm" type="button" onClick={() => setO(false)}>No</button></span> : <button className={cls} type="button" onClick={() => setO(true)}>{t}</button>
}
/** On a phone the details sit below the list, so scroll to them. */
export const toOne = () => { if (innerWidth < 1000) setTimeout(() => document.getElementById('one')?.scrollIntoView({ behavior: 'smooth' }), 40) }
