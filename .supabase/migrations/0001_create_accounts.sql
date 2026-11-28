create table if not exists public.accounts (
  id text primary key,
  first_name text not null,
  last_name text not null,
  email text not null unique,
  password text not null,
  salt text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  active boolean not null default true
);

create index if not exists accounts_email_idx on public.accounts (email);
