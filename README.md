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
| `test` | Checks for orders, prices, payment and login |
