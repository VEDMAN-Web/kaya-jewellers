import icons from '@/lib/icons.json'
import { photo, photoSet, size } from '@/lib/words'
import type { ReactNode } from 'react'

declare module 'react' {
  interface CSSProperties { [key: `--${string}`]: string | number | undefined }
}
const I = icons as unknown as Record<string, [string, number, number]>

export function Ic({ n }: { n: string }) {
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
export const Logo = ({ w = 160 }: { w?: number }) => <img src="/logo-deep.svg" width={w} height={Math.round(w * 0.306)} alt="Kaya Jewellery" />
/** A heading whose words rise one after the other. */
export const Wd = ({ t, as: T = 'h2' }: { t: string; as?: 'h1' | 'h2' }) => <T className="wds">{t.split(/\s+/).map((w, i) => <span key={i}><span className="wd" style={{ '--i': i }}><span>{w}</span></span>{' '}</span>)}</T>
export const Hd = ({ h, p }: { h: string; p?: string }) => <div className="hd"><Wd t={h} />{p && <p className="sub rv">{p}</p>}</div>
/** Three small photos that open like a fan beside a page title. */
export const Fan = ({ list }: { list: string[] }) => <div className="fan" aria-hidden="true">{list.slice(0, 3).map((n, i) => <span className="ph" key={n} style={{ '--i': i }}><Pic n={n} sizes="120px" eager /></span>)}</div>
export const None = ({ h, p, children }: { h: string; p: string; children?: ReactNode }) => <div className="none"><p><b>{h}</b></p><p>{p}</p>{children}</div>
