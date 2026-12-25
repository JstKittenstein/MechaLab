-- 002: tables, constraints, indexes. Depends on: 001.
-- Money is a whole number in the smallest unit we bill: IDR = rupiah, USD = cents.
begin;

create table public.profiles (
  id              uuid primary key references auth.users (id) on delete cascade,
  full_name       text not null default '' check (char_length(full_name) <= 120),
  locale          text not null default 'id' check (locale in ('id', 'en')),
  roblox_username text check (char_length(roblox_username) <= 40),
  discord_handle  text check (char_length(discord_handle) <= 40),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- Who is an admin. Not exposed through the API.
create table private.admins (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table private.admins enable row level security;

create table public.services (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_idn      text not null,
  title_eng      text not null,
  summary_idn    text not null default '',
  summary_eng    text not null default '',
  starting_price bigint check (starting_price >= 0),
  currency       public.currency_code not null default 'IDR',
  is_published   boolean not null default false,
  sort_order     integer not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create table public.portfolio_items (
  id           uuid primary key default gen_random_uuid(),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  service_id   uuid references public.services (id) on delete set null,
  title_idn    text not null,
  title_eng    text not null,
  body_idn     text not null default '',
  body_eng     text not null default '',
  cover_url    text check (cover_url ~ '^https://'),
  is_published boolean not null default false,
  sort_order   integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.portfolio_items (service_id);

create table public.inquiries (
  id         uuid primary key default gen_random_uuid(),
  client_id  uuid references public.profiles (id) on delete set null,
  name       text not null check (char_length(name) between 1 and 120),
  email      text not null check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  locale     text not null default 'id' check (locale in ('id', 'en')),
  service_id uuid references public.services (id) on delete set null,
  message    text not null check (char_length(message) between 1 and 5000),
  status     public.inquiry_status not null default 'new',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.inquiries (client_id);
create index on public.inquiries (service_id);
create index on public.inquiries (status, created_at desc);
create index on public.inquiries (lower(email)) where client_id is null;

create table public.orders (
  id          uuid primary key default gen_random_uuid(),
  order_no    bigint generated always as identity unique,
  client_id   uuid references public.profiles (id) on delete restrict,  -- null = off-platform client
  inquiry_id  uuid unique references public.inquiries (id) on delete set null,
  title       text not null check (char_length(title) between 1 and 200),
  description text not null default '',
  status      public.order_status not null default 'draft',
  currency    public.currency_code not null,
  progress    smallint not null default 0 check (progress between 0 and 100),  -- set by trigger
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (id, currency)
);
create index on public.orders (client_id);

create table public.quotations (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid not null,
  version     integer not null check (version > 0),
  status      public.quotation_status not null default 'draft',
  currency    public.currency_code not null,
  total_minor bigint not null default 0 check (total_minor >= 0),  -- set by trigger
  terms       text not null default '',
  valid_until date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (order_id, version),
  foreign key (order_id, currency) references public.orders (id, currency) on delete restrict
);
create unique index quotations_one_accepted on public.quotations (order_id) where status = 'accepted';

create table public.quotation_items (
  id               uuid primary key default gen_random_uuid(),
  quotation_id     uuid not null references public.quotations (id) on delete cascade,
  description      text not null check (char_length(description) between 1 and 500),
  quantity         integer not null default 1 check (quantity > 0),
  unit_price_minor bigint not null check (unit_price_minor >= 0),
  position         integer not null default 0
);
create index on public.quotation_items (quotation_id);

create table public.milestones (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders (id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 200),
  position     integer not null default 0,
  weight       integer not null default 1 check (weight between 1 and 100),
  status       public.milestone_status not null default 'pending',
  due_date     date,
  completed_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index on public.milestones (order_id, position);

create table public.payments (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null,
  amount_minor bigint not null check (amount_minor > 0),
  currency     public.currency_code not null,
  method       text not null check (char_length(method) between 1 and 60),
  status       public.payment_status not null default 'submitted',
  proof_path   text unique,
  verified_by  uuid references auth.users (id) on delete set null,
  verified_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  foreign key (order_id, currency) references public.orders (id, currency) on delete restrict
);
create index on public.payments (order_id);

create table public.deliverables (
  id           uuid primary key default gen_random_uuid(),
  order_id     uuid not null references public.orders (id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 200),
  storage_path text not null unique,
  is_released  boolean not null default false,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  check (storage_path like order_id::text || '/%')
);
create index on public.deliverables (order_id);

-- Admin-only notes, kept apart so no client policy can ever reach them.
create table public.internal_notes (
  id         uuid primary key default gen_random_uuid(),
  inquiry_id uuid references public.inquiries (id) on delete cascade,
  order_id   uuid references public.orders (id) on delete cascade,
  body       text not null,
  created_at timestamptz not null default now(),
  check (num_nonnulls(inquiry_id, order_id) = 1)
);
create index on public.internal_notes (inquiry_id);
create index on public.internal_notes (order_id);

create table public.audit_log (
  id         bigint generated always as identity primary key,
  actor_id   uuid,
  table_name text not null,
  row_id     uuid not null,
  action     text not null,
  old_row    jsonb,
  new_row    jsonb,
  created_at timestamptz not null default now()
);
create index on public.audit_log (table_name, row_id);

commit;
