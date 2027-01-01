'use client'
import { useRef, useState } from 'react'
import { addPhotos } from '@/app/admin/actions'
import { I, say } from './kit'

/** The six velvet colours, in the same order as on the website. */
export const VEL: [string, string][] = [['Emerald', 'e'], ['Wine', 'w'], ['Navy', 'n'], ['Coffee', 'c'], ['Ruby', 'r'], ['Gold', 'g']]
export const Velvets = ({ at, set }: { at: number; set: (i: number) => void }) => <div className="f"><span>Velvet colour</span><div className="vlv">{VEL.map(([t, c], i) => <button key={t} type="button" className={'vb ' + c} aria-pressed={at === i} aria-label={t} title={t} onClick={() => set(i)} />)}</div></div>
/** A button that takes photos from the phone or computer, by tap or by drop. */
export function Drop({ done, wide, alt = '' }: { done: (refs: string[]) => void; wide?: boolean; alt?: string }) {
  const box = useRef<HTMLInputElement>(null), [busy, setBusy] = useState(false), [over, setOver] = useState(false)
  const send = async (list: FileList | null) => {
    const files = [...(list || [])].slice(0, 12)
    if (!files.length) return
    setBusy(true)
    const got: string[] = []
    try { for (const x of files) { const f = new FormData(); f.append('photos', x); if (alt) f.append('alt', alt); const r = await addPhotos(f); if (r.error) { say(r.error, true); break } got.push(...(r.refs || [])) } } catch { say('The photo did not go up. Check your internet and try again.', true) }
    setBusy(false)
    if (box.current) box.current.value = ''
    if (got.length) done(got)
  }
  return <label className={'upl' + (wide ? ' wide' : '') + (over ? ' over' : '')} onDragOver={(e) => { e.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); send(e.dataTransfer.files) }}><input ref={box} className="vh" type="file" accept="image/*" multiple onChange={(e) => send(e.target.files)} disabled={busy} /><I n="cam" s={false} /><span><b>{busy ? 'Adding' : wide ? 'Drop photos here, or tap to choose' : 'Add photos'}</b><small>{wide ? 'Each photo is made lighter on its own, so the website stays fast' : 'From phone or computer'}</small></span></label>
}
