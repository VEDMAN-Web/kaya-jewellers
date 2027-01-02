// Makes the tables and puts in the first data. Safe to run again: it never overwrites what is already there.
import fs from 'node:fs'
import path from 'node:path'
import { randomBytes, scryptSync } from 'node:crypto'
import postgres from 'postgres'

const here = import.meta.dirname
const sql = postgres(process.env.DATABASE_URL, { onnotice: () => {} })
const seed = JSON.parse(fs.readFileSync(path.join(here, 'seed.json'), 'utf8'))
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

await sql.unsafe(fs.readFileSync(path.join(here, 'schema.sql'), 'utf8'))

const [{ n }] = await sql`select count(*)::int n from products`
if (!n) {
  for (const p of seed.products)
    await sql`insert into products ${sql({
      code: p.code, slug: slug(p.name + ' ' + p.code), name: p.name, cat: p.cat, typ: p.typ, occ: p.occ, tone: p.tone, stone: p.stone, box: p.box,
      set_text: p.set, look: p.look, d: p.d, wear: p.wear, price: p.price, mrp: p.mrp, stock: p.stock, photos: p.photos, velvet: p.velvet, rank: p.rank, live: true,
      seo_title: '', seo_desc: '' })}`
  await sql`insert into coupons (code, kind, amount, min) values ('KAYA10', 'percent', 10, 999) on conflict do nothing`
  console.log('Added', seed.products.length, 'designs')
}
for (const [key, value] of Object.entries(seed.settings)) await sql`insert into settings (key, value) values (${key}, ${sql.json(value)}) on conflict do nothing`

// Changes to data that is already saved. Each one runs a single time.
const [{ value: done }] = await sql`insert into settings (key, value) values ('changes', '{}') on conflict (key) do update set key = excluded.key returning value`
if (!done.gold) {
  const [{ value: home }] = await sql`select value from settings where key = 'home'`
  if (!home.slides.some((x) => x.velvet === 5)) home.slides.splice(2, 0, { code: 'KJ-E01', photo: 'arch22', velvet: 5 })
  await sql`update settings set value = ${sql.json(home)} where key = 'home'`
  await sql`update settings set value = value || '{"gold": true}' where key = 'changes'`
}
if (!done.night) {
  // The new home page opens with square photos.
  const [{ value: home }] = await sql`select value from settings where key = 'home'`, square = { arch13: '13a', arch14: '14a', arch22: '22g', arch12: '12a', arch20: '20a' }
  home.slides = home.slides.map((x) => ({ ...x, photo: square[x.photo] || x.photo }))
  home.wed.forEach((x) => { if (x.p === 'Ghungroo bead mala and studs') x.p = 'Ghungroo mala and studs' })
  await sql`update settings set value = ${sql.json(home)} where key = 'home'`
  await sql`update settings set value = value || '{"night": true}' where key = 'changes'`
}

if (!done.neat) {
  // Shorter words and a ring of photos on the home page. Anything the owner already rewrote is left alone.
  const was = JSON.parse(fs.readFileSync(path.join(here, 'short.json'), 'utf8')), get = async (key) => (await sql`select value from settings where key = ${key}`)[0].value
  const home = await get('home'), pages = await get('pages'), collections = await get('collections')
  for (const x of home.sections) {
    const w = was.home[x.k]
    if (w && x.h === w[0] && x.p === w[1]) [x.h, x.p] = [w[2], w[3]]
    if (x.k === 'order') x.on = false
  }
  if (home.slides.map((x) => x.photo).join() === '13a,14a,22g,12a,20a') home.slides = seed.settings.home.slides
  for (const [k, [a, b]] of Object.entries(was.pages)) if (pages[k].p === a) pages[k].p = b
  for (const [k, [a, b]] of Object.entries(was.collections)) if (collections[k]?.p === a) collections[k].p = b
  for (const [key, value] of Object.entries({ home, pages, collections })) await sql`update settings set value = ${sql.json(value)} where key = ${key}`
  await sql`update settings set value = value || '{"neat": true}' where key = 'changes'`
}

const [{ s }] = await sql`select count(*)::int s from staff`
if (!s && process.env.OWNER_LOGIN) {
  const pass = process.env.OWNER_PASS || randomBytes(9).toString('base64url')
  const salt = randomBytes(16)
  await sql`insert into staff (name, login, pass, role) values (${process.env.OWNER_NAME || 'Owner'}, ${process.env.OWNER_LOGIN.toLowerCase()}, ${salt.toString('hex') + ':' + scryptSync(pass, salt, 64).toString('hex')}, 'Owner')`
  if (!process.env.OWNER_PASS && process.env.OWNER_FILE) fs.writeFileSync(process.env.OWNER_FILE, pass + '\n', { mode: 0o600 })
  console.log('Added the owner login', process.env.OWNER_LOGIN)
}
await sql.end()
