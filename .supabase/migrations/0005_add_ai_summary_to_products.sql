alter table public.products
  add column if not exists ai_summary text,
  add column if not exists ai_summary_signature text,
  add column if not exists ai_summary_updated_at timestamptz;
