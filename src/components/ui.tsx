import icons from '@/lib/icons.json'
import { photo, photoSet, size } from '@/lib/words'
import type { ReactNode } from 'react'

declare module 'react' {
  interface CSSProperties { [key: `--${string}`]: string | number | undefined }
}
const I = icons as unknown as Record<string, [string, number, number]>
const LOTUS = ["M17 0c3.200 3.600 4.600 7 4.600 10.200 0 2.800-1.700 5.300-4.600 7.300-2.900-2-4.600-4.500-4.600-7.300C12.400 7 13.800 3.600 17 0z", "M6.200 4.200c3 1 5 3 6 6 .5 2.300 1.300 4.600 3.200 7-4.200-.2-7-1.700-8.300-4.500C6 10.300 5.700 7.400 6.200 4.200zM27.800 4.200c-3 1-5 3-6 6-.5 2.300-1.300 4.600-3.200 7 4.200-.2 7-1.700 8.300-4.500 1.100-2.400 1.400-5.300.9-8.500z", "M0 10c2.600-.3 4.700.3 6.300 1.700.9 2.200 2.600 3.900 5 5C6.300 17.800 1.600 15.500 0 10zM34 10c-2.600-.3-4.700.3-6.300 1.700-.9 2.200-2.600 3.900-5 5C27.700 17.800 32.400 15.500 34 10z"]

export function Ic({ n }: { n: string }) {
  if (n === 'lotus') return <svg width="34" height="18" viewBox="0 0 34 18" fill="currentColor" aria-hidden="true">{LOTUS.map((d) => <path key={d} d={d} />)}</svg>
  const [d, s, w] = I[n]
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
}
type PicProps = { n: string; alt?: string; sizes?: string; className?: string; eager?: boolean; loading?: string }
/** A photo in the right size for the screen. Every photo has its width and height, so nothing jumps while loading. */
export function Pic({ n, alt = '', sizes = '(max-width: 920px) 46vw, 262px', className, eager }: PicProps) {
  if (!n) return <span className="nopic" aria-hidden="true" />
  const [w, h] = size(n)
  return <img src={photo(n, 640)} srcSet={photoSet(n)} sizes={sizes} width={w} height={h} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" draggable={false} />
}
export const Logo = ({ w = 160 }: { w?: number }) => <img src="/logo-gold.svg" width={w} height={Math.round(w * 0.306)} alt="Kaya Jewellery" />
/** A heading whose words rise one after the other. */
export const Wd = ({ t, as: T = 'h2' }: { t: string; as?: 'h1' | 'h2' }) => <T className="wds">{t.split(/\s+/).map((w, i) => <span key={i}><span className="wd" style={{ '--i': i }}><span>{w}</span></span>{' '}</span>)}</T>
export const Orn = () => <div className="orn rv" aria-hidden="true"><Ic n="lotus" /></div>
export const Hd = ({ h, p }: { h: string; p?: string }) => <div className="hd"><Wd t={h} /><Orn />{p && <p className="sub rv">{p}</p>}</div>
export const Frame = () => <div className="fr" aria-hidden="true"><i className="tl" /><i className="tr" /><i className="bl" /><i className="br" /></div>
export const Tor = ({ c = '' }: { c?: string }) => <i className={'tor ' + c} aria-hidden="true" />
export const Lot = () => <span className="lt" aria-hidden="true"><Ic n="lotus" /></span>
export const None = ({ h, p, children }: { h: string; p: string; children?: ReactNode }) => <div className="none"><Lot /><p><b>{h}</b></p><p>{p}</p>{children}</div>
