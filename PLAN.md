# Kaya Jewellery: build plan

Online shop and admin panel for Kaya Jewellery, Rajkot. The approved design is the source for every screen.

## What we assume

| Question | Decision | Why |
|---|---|---|
| Who buys | Shoppers, one piece or more, at a shown price | The client sells online. Shops use the Wholesale page and its form |
| Payment | Razorpay (UPI, card, net banking, wallet) and cash on delivery | The usual choice in India. Online payment switches on when the client adds the keys in Settings |
| Login | Email and password. Ordering without an account also works | No SMS cost and no SMS approval needed |
| Returns | No return, no refund. Damaged or wrong pieces can be reported within 48 hours | Client policy. The exception is required by Indian consumer law |
| Prices, stock, delivery fee, coupon | Sample values until the client gives the real ones | All of them can be changed in the admin panel |

## How it is built

- One Next.js app holds the shop and the admin panel. One program to run, one to update.
- PostgreSQL keeps the data. Stock, orders and payments change together or not at all.
- Plain SQL, no extra database layer.
- Shop pages are made ahead of time and refreshed when something changes in the admin panel, so they open fast.
- Photos are resized once into small WebP files.
- Animations move only position and opacity, and start only when they are on screen.

## Steps and checks

1. **Base**: app, database tables, first data from the design. Check: a clean database fills itself, and the app builds.
2. **Shop pages**: home, collection with filters, product, wholesale, about, contact, policies. Check: same look as the design at 1440, 768 and 390 px, no sideways scroll.
3. **Cart and checkout**: server works out every price, stock is held inside the order, coupon rules. Check: changed prices in the browser are ignored, two buyers cannot take the last piece.
4. **Payment**: Razorpay order, signature check, webhook. Check: a wrong signature is refused, a repeated webhook changes nothing.
5. **Accounts**: sign up, sign in, new password by email code, addresses, orders, bill, review, problem report. Check: nobody can open another person's order.
6. **Admin panel**: dashboard, visitors, orders, customers, designs, photos, coupons, reviews, problems, enquiries, page editor, settings, staff with roles. Check: each role sees only its own parts, each change shows on the shop.
7. **Speed**: Check: no long task over 200 ms while scrolling, main page under 2.5 s on a slow phone.
8. **Safety**: login limits, hashed passwords, locked keys, upload checks, safe headers. Check: one test for each.
9. **Live**: DigitalOcean server with its own database and its own address, daily backup, update on every push to `main`. Check: full order on the live address, other sites on the server still answer.

## Not in this build

Courier booking, SMS login, a mobile app, other languages. Each can be added later without changing what is here.

## State on 1 January 2027

Steps 1 to 9 are done. Shopping journey 99 checks, admin panel 193 checks, safety and last-piece race 29 checks, all passed on computer and phone size. Scrolling stays at 60 frames a second on every page, also on a processor four times slower. Live at https://kaya.143-244-141-17.sslip.io.

Still needed from the client: real prices and stock, Razorpay keys, mailbox app password, GST number, and a last look at the names and policy words.

## New shop look, 2 January 2027
The client wanted a quieter, photo-led look than the first bridal one. A dark version was tried and turned down the same day, so the shop is light: pearl ground, soft blush, champagne and sage shades that merge, gold buttons, crisp photos. Only the shop's look changed: the admin, orders, payments, data and server are the same.
- `src/styles/shop.css` and `type.css` hold the whole look. Fonts: Italiana for headings, Albert Sans for the rest.
- First screen: a ring of small photos (`Hero` in `bits.tsx`) that follows the finger and settles like a spring. One short line of words. Tall photos work best.
- Sizes are small on purpose: 1100px wide, five designs in a row (three in the collection), 29px headings. Keep new parts to this scale.
- Motion: a product photo travels from its card to its page, filters slide the cards, photos wipe in on computers and rise on phones. All of it is in the `motion` part of `shop.css`.
- Long product text sits in tabs (`Info`). The home part 'How an order travels' is switched off and can be switched on in admin.
- The cloth colour chosen in admin sets the soft tint behind a slide, a page top or a product.
- Older looks: the first one is commit `95bf3e5`, the dark one is commit `ac67694`.
