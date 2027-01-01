# Kaya Jewellery

Online shop and admin panel for Kaya Jewellery, Rajkot. Built with Next.js and PostgreSQL. The plan is in [PLAN.md](PLAN.md).

## Run it on your computer

1. Copy `.env.example` to `.env.local` and fill it.
2. `npm install`
3. `node --env-file=.env.local db/setup.mjs` makes the tables, adds the first designs and the owner login.
4. `npm run dev`, then open http://localhost:3000. The admin panel is at `/admin`.

## Where things are

| Folder | What is in it |
|---|---|
| `src/app/(shop)` | Pages the customer sees |
| `src/app/admin` | The admin panel |
| `src/lib` | Prices, orders, payment, login, email |
| `db` | Tables and first data |
| `deploy` | Server setup and updates |

## On the server

- `deploy/install.sh` sets everything up once: database, secret keys, first data, service, web address, lock (SSL), backup.
- Every push to `main` goes live by itself in about two minutes (`deploy/update.sh`). If a build fails, the old version keeps running.
- A copy of the data and photos is kept every night for 14 days in `/srv/kaya/backup`.
- `node --env-file=/srv/kaya/env db/owner-link.mjs owner` prints a link to choose a new owner password. It works once, for two days.
- City names of visitors come from [DB-IP](https://db-ip.com) (CC BY 4.0). Run `db/cities.mjs` once a year for a fresh list.
