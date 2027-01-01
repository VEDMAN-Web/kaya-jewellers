create table if not exists settings (key text primary key, value jsonb not null, at timestamptz not null default now());

create table if not exists products (
  code text primary key, slug text unique not null, name text not null, cat text not null, typ text not null, occ text not null,
  tone text[] not null default '{}', stone text[] not null default '{}', box text[] not null default '{}',
  set_text text not null default '', look text not null default '', d text not null default '', wear text not null default '',
  price int not null check (price >= 0), mrp int, stock int not null default 0 check (stock >= 0),
  photos text[] not null default '{}', velvet int not null default 4, rank int not null default 1000, live boolean not null default false,
  seo_title text not null default '', seo_desc text not null default '', at timestamptz not null default now(), edited timestamptz not null default now());

create table if not exists media (ref text primary key, w int not null, h int not null, bytes int not null, alt text not null default '', at timestamptz not null default now());

create table if not exists customers (
  id serial primary key, name text not null, email text unique not null, phone text not null default '', pass text not null,
  saved text[] not null default '{}', at timestamptz not null default now(), seen timestamptz not null default now());

create table if not exists addresses (
  id serial primary key, customer_id int not null references customers on delete cascade, name text not null, phone text not null,
  house text not null, area text not null, city text not null, state text not null, pin text not null, main boolean not null default false);

create table if not exists staff (
  id serial primary key, name text not null, login text unique not null, pass text not null, role text not null,
  active boolean not null default true, seen timestamptz, at timestamptz not null default now());

create table if not exists sessions (hash text primary key, kind char(1) not null, ref int not null, ends timestamptz not null);
create table if not exists codes (email text primary key, hash text not null, tries int not null default 0, ends timestamptz not null);

create table if not exists coupons (
  code text primary key, kind text not null check (kind in ('percent', 'flat')), amount int not null check (amount > 0), min int not null default 0,
  max_uses int, used int not null default 0, ends date, active boolean not null default true, at timestamptz not null default now());

create sequence if not exists order_no start 1001;
create table if not exists orders (
  id serial primary key, no text unique not null default 'KJ' || nextval('order_no'), key text not null, customer_id int references customers on delete set null,
  email text not null, name text not null, phone text not null, addr jsonb not null,
  sub int not null, disc int not null default 0, coupon text, ship int not null default 0, total int not null,
  pay text not null check (pay in ('online', 'cod')), paid text not null default 'due' check (paid in ('due', 'paid', 'refunded')),
  draft boolean not null default false, held boolean not null default true, stage int not null default 0, stamps jsonb not null default '{}',
  courier text not null default '', awb text not null default '', link text not null default '', eta date not null,
  note text not null default '', memo text not null default '', rzp_order text unique, rzp_payment text, at timestamptz not null default now());
create index if not exists orders_at on orders (at desc);
create index if not exists orders_customer on orders (customer_id);
create table if not exists order_items (
  order_id int not null references orders on delete cascade, code text not null, name text not null, photo text not null default '',
  price int not null, qty int not null check (qty > 0), primary key (order_id, code));
create table if not exists order_log (id serial primary key, order_id int not null references orders on delete cascade, by_name text not null, text text not null, at timestamptz not null default now());

create table if not exists reviews (
  id serial primary key, code text not null references products on update cascade on delete cascade, order_id int not null references orders on delete cascade,
  name text not null, rating int not null check (rating between 1 and 5), text text not null default '', status text not null default 'new', at timestamptz not null default now(),
  unique (order_id, code));
create table if not exists problems (
  id serial primary key, order_id int not null references orders on delete cascade, kind text not null, text text not null default '', photos text[] not null default '{}',
  status text not null default 'new', reply text not null default '', at timestamptz not null default now());
create table if not exists enquiries (
  id serial primary key, kind text not null, name text not null, phone text not null, email text not null default '', shop text not null default '', city text not null default '',
  ord text not null default '', msg text not null default '', status text not null default 'new', note text not null default '', at timestamptz not null default now());

create table if not exists visits (id bigserial primary key, at timestamptz not null default now(), sid text not null, path text not null, code text, src text not null default 'Typed the address', device text not null, back boolean not null default false, city text not null default '');
create index if not exists visits_at on visits (at);
create table if not exists live (sid text primary key, path text not null, device text not null, city text not null default '', began timestamptz not null default now(), seen timestamptz not null default now());
create table if not exists taps (day date not null, kind text not null, name text not null, n int not null default 1, primary key (day, kind, name));
create table if not exists steps (day date not null, sid text not null, step int not null, primary key (day, sid, step));

create table if not exists outbox (id serial primary key, to_mail text not null, subject text not null, html text not null, status text not null default 'wait', tries int not null default 0, error text not null default '', at timestamptz not null default now());
create table if not exists audit (id serial primary key, who text not null, text text not null, at timestamptz not null default now());
