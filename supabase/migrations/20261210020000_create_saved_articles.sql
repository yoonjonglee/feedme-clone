-- Saved articles: snapshots of conversion results the user chose to save.
-- One row per (user, url); saving the same url again replaces the snapshot.
-- Owner-only access via RLS (see docs/decisions/data-persistence.md).

create table public.saved_articles (
  id uuid not null primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null,
  title text not null,
  author text,
  markdown text not null,
  saved_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint saved_articles_user_url_key unique (user_id, url)
);

-- The list reads one user's rows newest first.
create index saved_articles_user_saved_at_idx
  on public.saved_articles (user_id, saved_at desc);

alter table public.saved_articles enable row level security;

-- New tables are not exposed to the Data API automatically: grant explicitly.
revoke all on table public.saved_articles from anon, authenticated;
grant select, delete on table public.saved_articles to authenticated;
grant insert (url, title, author, markdown) on table public.saved_articles to authenticated;
grant update (title, author, markdown, saved_at) on table public.saved_articles to authenticated;
grant all on table public.saved_articles to service_role;

create policy "Users can view their own saved articles"
  on public.saved_articles for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can save articles for themselves"
  on public.saved_articles for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can replace their own saved articles"
  on public.saved_articles for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own saved articles"
  on public.saved_articles for delete
  to authenticated
  using ((select auth.uid()) = user_id);
