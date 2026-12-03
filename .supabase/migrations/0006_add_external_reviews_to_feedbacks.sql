alter table public.products_feedbacks
  alter column created_by drop not null,
  add column if not exists author_name text,
  add column if not exists source text not null default 'engageai',
  add column if not exists external_review_id text;

create unique index if not exists products_feedbacks_external_unique_idx
  on public.products_feedbacks (product_id, external_review_id)
  where external_review_id is not null;
