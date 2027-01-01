'use client'
import { useRef, useState, type InputHTMLAttributes } from 'react'

export type Form = ReturnType<typeof useForm>
/** Keeps what is typed, and the message for each box that is wrong. */
export function useForm(first: Record<string, string>, more?: (k: string, v: string) => Record<string, string> | { [k: string]: undefined }) {
  const [v, setV] = useState(first), [bad, setBad] = useState<Record<string, string>>({}), box = useRef<HTMLElement | null>(null)
  const set = (k: string, x: string) => { const m = (more?.(k, x) || {}) as Record<string, string>; setV((o) => ({ ...o, [k]: x, ...m })); setBad((b) => { const n = { ...b }; delete n[k]; Object.keys(m).forEach((j) => m[j] && delete n[j]); return n }) }
  const wrong = (b?: Record<string, string>) => { setBad(b || {}); if (b && Object.keys(b).length) setTimeout(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(), 50); return !!b && Object.keys(b).length > 0 }
  return { v, set, bad, wrong, reset: (x: Record<string, string>) => { setV(x); setBad({}) }, box }
}
export function Field({ f, k, l, hint, type = 'text', ...more }: { f: Form; k: string; l: string; hint?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'form'>) {
  return <label className="fl1"><span>{l}</span><input type={type} value={f.v[k] || ''} onChange={(e) => f.set(k, e.target.value)} aria-invalid={!!f.bad[k]} {...more} />{f.bad[k] && <em className="er">{f.bad[k]}</em>}{hint && <em className="hi">{hint}</em>}</label>
}
export const tel = { inputMode: 'tel' as const, autoComplete: 'tel' }
export function AddressFields({ f }: { f: Form }) {
  return <><div className="fr2"><Field f={f} k="name" l="Full name" autoComplete="name" /><Field f={f} k="phone" l="Mobile number" {...tel} /></div>
    <div className="fr2 pc2"><Field f={f} k="pin" l="PIN code" inputMode="numeric" maxLength={6} autoComplete="postal-code" /><Field f={f} k="city" l="City" autoComplete="address-level2" /></div>
    <Field f={f} k="house" l="House or flat number, building" autoComplete="address-line1" />
    <div className="fr2"><Field f={f} k="area" l="Area and street" autoComplete="address-line2" /><Field f={f} k="state" l="State" autoComplete="address-level1" /></div></>
}
