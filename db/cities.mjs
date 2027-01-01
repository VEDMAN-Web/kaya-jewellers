// Loads the list that tells the city of a visitor. Needed once; run again once a year for a fresh list.
// Use: node --env-file=.env db/cities.mjs   (downloads about 190 MB for a moment, keeps about 15 MB)
// City data by DB-IP.com, licence CC BY 4.0. The link to them on the Visitors page must stay.
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import readline from 'node:readline'
import zlib from 'node:zlib'
import postgres from 'postgres'

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cities-')), sql = postgres(process.env.DATABASE_URL, { max: 1, onnotice: () => {} })
try {
  const file = execFileSync('npm', ['pack', '@ip-location-db/dbip-city', '--silent'], { cwd: dir }).toString().trim().split('\n').pop()
  execFileSync('tar', ['xzf', file, 'package/dbip-city-ipv4.csv.gz', 'package/dbip-city-ipv6.csv.gz'], { cwd: dir })
  await sql.begin(async (tx) => {
    await tx`drop table if exists ip_city_new`
    await tx`create table ip_city_new (a inet primary key, city text not null)`
    let all = 0
    for (const f of ['dbip-city-ipv4.csv.gz', 'dbip-city-ipv6.csv.gz']) {
      const lines = readline.createInterface({ input: fs.createReadStream(path.join(dir, 'package', f)).pipe(zlib.createGunzip()) })
      let was = null, rows = []
      const put = async () => { if (rows.length) await tx`insert into ip_city_new ${tx(rows, 'a', 'city')} on conflict do nothing`; all += rows.length; rows = [] }
      for await (const l of lines) {
        const x = l.split(','), city = x[2] === 'IN' ? (x[5] || '').replace(/"/g, '').replace(/\s*\(.*\)/, '').trim() : x[2] ? 'Outside India' : ''
        if (city === was) continue
        was = city
        rows.push({ a: x[0], city })
        if (rows.length === 5000) await put()
      }
      await put()
    }
    await tx`drop table if exists ip_city`
    await tx`alter table ip_city_new rename to ip_city`
    console.log('Cities ready:', all, 'rows')
  })
} finally { fs.rmSync(dir, { recursive: true, force: true }); await sql.end() }
