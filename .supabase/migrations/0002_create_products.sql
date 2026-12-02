create table if not exists public.products (
  id text primary key,
  name text not null,
  description text,
  image_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  score boolean not null default false,
  external_link text not null
);

create index if not exists products_created_at_idx
  on public.products (created_at desc, id desc);
