// Prints a link that lets one staff member choose a password. It works once, for two days.
// Use: node --env-file=.env db/owner-link.mjs owner
import { createHash, randomBytes } from 'node:crypto'
import postgres from 'postgres'

const sql = postgres(process.env.DATABASE_URL, { max: 1 }), login = (process.argv[2] || 'owner').toLowerCase()
const [s] = await sql`select login from staff where login = ${login} and active`
if (!s) { console.error('Nobody has the ID ' + login); process.exit(1) }
const t = randomBytes(24).toString('base64url'), hash = createHash('sha256').update(t).digest('hex'), ends = new Date(Date.now() + 2 * 864e5)
await sql`insert into codes (email, hash, tries, ends) values (${'start:' + login}, ${hash}, 0, ${ends}) on conflict (email) do update set hash = excluded.hash, tries = 0, ends = excluded.ends`
console.log(process.env.SITE_URL + '/admin/start?t=' + t)
await sql.end()
