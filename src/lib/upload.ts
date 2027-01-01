import 'server-only'
import fs from 'node:fs/promises'
import path from 'node:path'
import { randomBytes } from 'node:crypto'
import sharp from 'sharp'
import { sql } from './db'

export const MEDIA = process.env.MEDIA_DIR || path.join(process.cwd(), 'media')
/** Saves photos as small WebP files. Anything that is not really a picture is refused. */
export async function savePhotos(files: File[], max: number, alt = '') {
  const refs: string[] = []
  await fs.mkdir(MEDIA, { recursive: true })
  for (const f of files.filter((x) => x && typeof x === 'object' && x.size).slice(0, max)) {
    if (f.size > 12e6) throw new Error('This photo is too big. Please choose one under 12 MB.')
    let big: Buffer, w: number, h: number
    try {
      const r = await sharp(Buffer.from(await f.arrayBuffer()), { limitInputPixels: 6e7 }).rotate().resize({ width: 960, height: 1400, fit: 'inside', withoutEnlargement: true }).webp({ quality: 82 }).toBuffer({ resolveWithObject: true })
      big = r.data; w = r.info.width; h = r.info.height
    } catch { throw new Error('This file is not a photo we can read. Please use JPG, PNG or WebP.') }
    const ref = `u-${randomBytes(6).toString('hex')}-${w}x${h}`
    for (const k of [320, 640, 960]) if (k === 320 || (k === 640 && w > 320) || (k === 960 && w > 640)) await fs.writeFile(path.join(MEDIA, `${ref}-${k}.webp`), await sharp(big).resize({ width: Math.min(k, w) }).webp({ quality: k === 320 ? 76 : 80 }).toBuffer())
    await sql`insert into media (ref, w, h, bytes, alt) values (${ref}, ${w}, ${h}, ${big.length}, ${alt || f.name.replace(/\.\w+$/, '').slice(0, 120)})`
    refs.push(ref)
  }
  return refs
}
export async function dropPhoto(ref: string) {
  if (!/^u-[a-f0-9]{12}-\d+x\d+$/.test(ref)) return
  await sql`delete from media where ref = ${ref}`
  for (const k of [320, 640, 960]) await fs.rm(path.join(MEDIA, `${ref}-${k}.webp`), { force: true })
}
