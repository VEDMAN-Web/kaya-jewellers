'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { logout } from '@/app/admin/actions'
import { I, Img, say, setBar, useBar, useToast } from './kit'

const MENU: [string, [string, string, string, string][]][] = [
  ['Overview', [['dashboard', 'Dashboard', '/admin', 'dash'], ['visitors', 'Visitors', '/admin/visitors', 'eye'], ['report', 'Design report', '/admin/report', 'bars']]],
  ['Sales', [['orders', 'Orders', '/admin/orders', 'box'], ['customers', 'Customers', '/admin/customers', 'shop'], ['coupons', 'Coupons', '/admin/coupons', 'rupee'], ['problems', 'Problems', '/admin/problems', 'clock'], ['enquiries', 'Enquiries', '/admin/enquiries', 'chat']]],
  ['Catalogue', [['designs', 'Designs', '/admin/designs', 'gem'], ['filters', 'Categories and filters', '/admin/filters', 'filt'], ['reviews', 'Reviews', '/admin/reviews', 'tick']]],
  ['Website', [['home', 'Home page', '/admin/home', 'home'], ['pages', 'Pages and policies', '/admin/pages', 'page'], ['photos', 'Photos', '/admin/photos', 'cam'], ['google', 'Google listing', '/admin/google', 'look']]],
  ['Admin', [['settings', 'Settings', '/admin/settings', 'gear'], ['staff', 'Staff and access', '/admin/staff', 'key']]],
]
export type Live = { online: number; orders: number; enquiries: number; problems: number; reviews: number; notes: { t: string; s: string; to: string; i: string }[] }
type Hit = { t: string; s: string; to: string; a?: string; i?: string }
export const liveNow = { v: null as Live | null, subs: new Set<(l: Live) => void>() }
export function useLive(first = 0) { const [n, setN] = useState(liveNow.v?.online ?? first); useEffect(() => { const f = (l: Live) => setN(l.online); liveNow.subs.add(f); return () => { liveNow.subs.delete(f) } }, []); return n }

export function Shell({ me, parts, children }: { me: { name: string; role: string }; parts: string[]; children: ReactNode }) {
  const path = usePathname(), go = useRouter(), b = useBar(), ts = useToast(), [slim, setSlim] = useState(false), [menu, setMenu] = useState(false), [pop, setPop] = useState(''), [q, setQ] = useState(''), [hits, setHits] = useState<Hit[] | null>(null), [live, setLive] = useState<Live | null>(liveNow.v), [busy, setBusy] = useState(false), top = useRef<HTMLElement>(null)
  const ini = me.name.split(/\s+/).map((x) => x[0]).slice(0, 2).join('').toUpperCase(), all = parts.includes('*'), can = (k: string) => all || parts.includes(k)
  useEffect(() => { setMenu(false); setPop(''); setQ('') }, [path])
  useEffect(() => { try { setSlim(localStorage.getItem('k_slim') === '1') } catch {} }, [])
  useEffect(() => {
    let old = liveNow.v
    const pull = async () => {
      if (document.hidden) return
      try { const r = await fetch('/admin/live'); if (r.status === 401) return location.assign('/admin/login'); const l = (await r.json()) as Live; if (old && l.orders > old.orders) { say('A new order has come'); go.refresh() } old = l; liveNow.v = l; setLive(l); liveNow.subs.forEach((f) => f(l)) } catch {}
    }
    pull(); const t = setInterval(pull, 7000); document.addEventListener('visibilitychange', pull)
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', pull) }
  }, [go])
  useEffect(() => { const f = (e: Event) => { if (!top.current?.contains(e.target as Node)) { setPop(''); setHits(null) } }, k = (e: KeyboardEvent) => e.key === 'Escape' && (setPop(''), setHits(null), setMenu(false)); addEventListener('pointerdown', f); addEventListener('keydown', k); return () => { removeEventListener('pointerdown', f); removeEventListener('keydown', k) } }, [])
  useEffect(() => { if (q.trim().length < 2) return setHits(null); const c = new AbortController(), t = setTimeout(() => fetch('/admin/find?q=' + encodeURIComponent(q.trim()), { signal: c.signal }).then((r) => r.json()).then(setHits).catch(() => {}), 200); return () => { clearTimeout(t); c.abort() } }, [q])
  const flip = () => { if (innerWidth < 1000) return setMenu(!menu); setSlim(!slim); try { localStorage.setItem('k_slim', slim ? '0' : '1') } catch {} }
  const badge: Record<string, number> = { orders: live?.orders || 0, enquiries: live?.enquiries || 0, problems: live?.problems || 0, reviews: live?.reviews || 0 }, bell = live ? live.orders + live.enquiries + live.problems : 0
  const save = async () => { setBusy(true); await b.save?.(); setBusy(false) }
  return <div className="A"><div className={'shl' + (slim ? ' slim' : '') + (menu ? ' open' : '')}><div className={'vl' + (menu ? ' open' : '')} onClick={() => setMenu(false)} />
    <aside className="sd" aria-label="Menu"><div className="lg"><img className="lo" src="/logo-gold.svg" alt="Kaya Jewellery" /></div><nav>{MENU.map(([g, l]) => { const x = l.filter(([k]) => can(k)); return x.length > 0 && <div key={g}><p className="gt">{g}</p>{x.map(([k, t, to, i]) => { const at = to === '/admin' ? path === to : path.startsWith(to); return <Link key={k} className={'mi' + (at ? ' on' : '')} href={to} title={t} aria-current={at ? 'page' : undefined}><I n={i} s={false} /><span>{t}</span>{badge[k] > 0 && <em>{badge[k]}</em>}</Link> })}</div> })}</nav><div className="me"><i className="av">{ini}</i><Link href="/admin/me" title="Change my password"><b>{me.name}</b><span>{me.role}</span></Link><a className="ib" href="/" target="_blank" aria-label="See the website" title="See the website"><I n="eye" /></a><button className="ib" type="button" aria-label="Sign out" title="Sign out" onClick={() => logout().then(() => location.assign('/admin/login'))}><I n="out" /></button></div></aside>
    <div className="mn"><header className="tb" ref={top}><button className="ib" type="button" aria-label="Open or close the menu" aria-expanded={menu} onClick={flip}><I n="menu" s={false} /></button>{b.back && <Link className="bk" href={b.back[1]}><I n="left" /><span>{b.back[0]}</span></Link>}<h1>{b.title}</h1><span className="sp" />
      {b.dirty && <span className="ns">Not saved yet</span>}{b.save && <button className="b wine" type="button" disabled={!b.dirty || busy} onClick={save}>{busy ? 'Saving' : 'Save'}</button>}{b.extra}
      <div className="gs pos sx"><I n="look" /><input type="search" aria-label="Search everything" placeholder="Search design, order, phone" value={q} onChange={(e) => setQ(e.target.value)} /><div className={'dd' + (hits ? ' open' : '')}>{hits?.map((h) => <Link key={h.to + h.t} className="nt" href={h.to}>{h.a ? <Img n={h.a} /> : <I n={h.i || 'box'} s={false} />}<span><b>{h.t}</b><small>{h.s}</small></span></Link>)}{hits && !hits.length && <p className="gn">Nothing found. Try a code like KJ-N03 or an order number.</p>}</div></div>
      <div className="pos"><button className="ib" type="button" aria-label="What is new" aria-expanded={pop === 'b'} onClick={() => setPop(pop === 'b' ? '' : 'b')}><I n="bell" s={false} />{bell > 0 && <em>{bell}</em>}</button><div className={'dd' + (pop === 'b' ? ' open' : '')}><div className="ph"><h2>What is new</h2></div>{live?.notes.map((n, i) => <Link key={i} className="nt" href={n.to}><I n={n.i} s={false} /><span><b>{n.t}</b><small>{n.s}</small></span></Link>)}{!live?.notes.length && <p className="gn">Nothing is waiting for you.</p>}</div></div>
      <div className="pos"><button className="avb" type="button" aria-label="Your account" aria-expanded={pop === 'u'} onClick={() => setPop(pop === 'u' ? '' : 'u')}><i className="av">{ini}</i></button><div className={'dd us' + (pop === 'u' ? ' open' : '')}><a className="nt" href="/" target="_blank"><I n="eye" s={false} /><span><b>See the website</b></span></a><Link className="nt" href="/admin/me"><I n="key" s={false} /><span><b>Change my password</b></span></Link><button className="nt" type="button" onClick={() => logout().then(() => location.assign('/admin/login'))}><I n="out" s={false} /><span><b>Sign out</b></span></button></div></div></header>
      {children}</div></div>
    <div className={'ts' + (ts.on ? ' open' : '') + (ts.bad ? ' bad' : '')} role="status"><I n={ts.bad ? 'x' : 'tick'} /><span>{ts.t}</span></div></div>
}
export { setBar }
