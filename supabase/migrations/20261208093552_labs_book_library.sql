-- Personal book library for the tutor (owner-only).
-- Text blocks extracted from the owner's own books, with page references. The
-- PDFs never leave the owner's computer. Kept apart from lab_theory_chunks,
-- which is authored platform content. Everything lives in the unexposed private
-- schema; browsers have no grant at all, RLS restricts rows to their owner, and
-- the two RPCs are server-only (service_role), called by the labs-tutor function
-- with the already authenticated user id.
-- Search is Portuguese full-text (same as lab_search_theory): no embeddings, no
-- provider quota, small footprint on the free plan.

create table if not exists private.lab_books (
  book_id text primary key check (book_id ~ '^[a-z0-9_]{3,40}$'),
  owner_id uuid not null references auth.users(id) on delete cascade,
  subject text not null check (subject in ('Matemática','Física','Química','Biologia')),
  title text not null check (char_length(title) between 3 and 200),
  level text not null default 'medio' check (level in ('base','medio','avancado')),
  extraction jsonb not null default '{}'::jsonb check (jsonb_typeof(extraction) = 'object'),
  imported_at timestamptz not null default now()
);

create table if not exists private.lab_book_chunks (
  chunk_id text primary key check (chunk_id ~ '^[a-z0-9_]{3,40}:[0-9]{1,4}:[0-9]{1,6}$'),
  book_id text not null references private.lab_books(book_id) on delete cascade,
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('teoria','exemplo','exercicio','exercicio_resolvido')),
  heading text not null default '' check (char_length(heading) <= 300),
  body text not null check (char_length(body) between 40 and 4000),
  page_start integer not null check (page_start between 1 and 5000),
  page_end integer not null check (page_end between page_start and 5000),
  topic_ids text[] not null default '{}' check (cardinality(topic_ids) <= 3),
  topic_scores real[] not null default '{}' check (cardinality(topic_scores) = cardinality(topic_ids)),
  has_formula boolean not null default false,
  search_vector tsvector generated always as (
    setweight(to_tsvector('portuguese'::regconfig, heading), 'A') ||
    setweight(to_tsvector('portuguese'::regconfig, body), 'B')
  ) stored
);

create index if not exists lab_book_chunks_search_idx on private.lab_book_chunks using gin (search_vector);
create index if not exists lab_book_chunks_topics_idx on private.lab_book_chunks using gin (topic_ids);
create index if not exists lab_book_chunks_book_idx on private.lab_book_chunks (book_id);
create index if not exists lab_book_chunks_owner_idx on private.lab_book_chunks (owner_id);
create index if not exists lab_books_owner_idx on private.lab_books (owner_id);

alter table private.lab_books enable row level security;
alter table private.lab_book_chunks enable row level security;

-- Defence in depth: even if a grant is added later by mistake, a signed-in user
-- only ever sees their own rows, and anonymous visitors see nothing.
create policy lab_books_owner_select on private.lab_books
  for select to authenticated using (owner_id = (select auth.uid()));
create policy lab_book_chunks_owner_select on private.lab_book_chunks
  for select to authenticated using (owner_id = (select auth.uid()));

revoke all on private.lab_books, private.lab_book_chunks from public, anon, authenticated;
grant select, insert, update, delete on private.lab_books, private.lab_book_chunks to service_role;

-- Import one batch. p_replace=true on the first batch of a book removes the
-- previous import of that book, so re-running the pipeline is idempotent.
create or replace function public.lab_import_book(p_owner uuid, p_book jsonb, p_chunks jsonb, p_replace boolean default false)
returns integer
language plpgsql
set search_path = ''
as $$
declare
  inserted integer;
begin
  if p_owner is null or not private.lab_user_exists(p_owner) then
    raise exception 'INVALID_USER' using errcode = '22023';
  end if;
  if jsonb_typeof(p_chunks) <> 'array' or jsonb_array_length(p_chunks) > 1000 then
    raise exception 'INVALID_BATCH' using errcode = '22023';
  end if;
  insert into private.lab_books as b (book_id, owner_id, subject, title, level, extraction)
  values (p_book->>'book_id', p_owner, p_book->>'subject', p_book->>'title', coalesce(p_book->>'level','medio'), coalesce(p_book->'extraction','{}'::jsonb))
  on conflict (book_id) do update set subject = excluded.subject, title = excluded.title, level = excluded.level,
    extraction = excluded.extraction, imported_at = now()
  where b.owner_id = p_owner;
  if not found then
    raise exception 'BOOK_OWNED_BY_ANOTHER_USER' using errcode = '42501';
  end if;
  if p_replace then
    delete from private.lab_book_chunks where book_id = p_book->>'book_id' and owner_id = p_owner;
  end if;
  insert into private.lab_book_chunks (chunk_id, book_id, owner_id, kind, heading, body, page_start, page_end, topic_ids, topic_scores, has_formula)
  select c.chunk_id, p_book->>'book_id', p_owner, c.kind, coalesce(c.heading, ''), c.body, c.page_start, c.page_end,
         coalesce(c.topic_ids, '{}'), coalesce(c.topic_scores, '{}'), coalesce(c.has_formula, false)
  from jsonb_to_recordset(p_chunks) as c(chunk_id text, kind text, heading text, body text, page_start integer, page_end integer,
                                         topic_ids text[], topic_scores real[], has_formula boolean)
  where split_part(c.chunk_id, ':', 1) = p_book->>'book_id'
  on conflict (chunk_id) do update set kind = excluded.kind, heading = excluded.heading, body = excluded.body,
    page_start = excluded.page_start, page_end = excluded.page_end, topic_ids = excluded.topic_ids,
    topic_scores = excluded.topic_scores, has_formula = excluded.has_formula;
  get diagnostics inserted = row_count;
  return inserted;
end;
$$;

-- Best 1–5 excerpts of the owner's books for the current topic. Any word of the
-- learner's question may match (OR query); the topic filter is mandatory, like
-- lab_search_theory. Books at the requested level get a small boost.
create or replace function public.lab_search_books(p_user_id uuid, p_topic_id text, p_query text, p_level text default null, p_limit integer default 3)
returns table(chunk_id text, book_id text, book_title text, kind text, heading text, body text, page_start integer, page_end integer, rank real)
language sql
stable
set search_path = ''
as $$
  with words as (
    select string_agg(quote_literal(lexeme), ' | ') as q
    from unnest(to_tsvector('portuguese'::regconfig, left(coalesce(p_query, ''), 1600)))
  ), query as (
    select case when q is null then null else to_tsquery('portuguese'::regconfig, q) end as terms from words
  )
  select c.chunk_id, c.book_id, b.title, c.kind, c.heading, left(c.body, 1800), c.page_start, c.page_end,
         (coalesce(ts_rank_cd(c.search_vector, q.terms), 0)
           + case when c.topic_ids[1] = p_topic_id then .05 else 0 end
           + case when p_level is not null and b.level = p_level then .03 else 0 end)::real as rank
  from private.lab_book_chunks c
  join private.lab_books b on b.book_id = c.book_id and b.owner_id = c.owner_id
  cross join query q
  where c.owner_id = p_user_id
    and p_topic_id = any (c.topic_ids)
    and (q.terms is null or c.search_vector @@ q.terms)
  order by rank desc, c.chunk_id
  limit least(greatest(coalesce(p_limit, 3), 1), 5);
$$;

revoke execute on function public.lab_import_book(uuid, jsonb, jsonb, boolean) from public, anon, authenticated;
revoke execute on function public.lab_search_books(uuid, text, text, text, integer) from public, anon, authenticated;
grant execute on function public.lab_import_book(uuid, jsonb, jsonb, boolean) to service_role;
grant execute on function public.lab_search_books(uuid, text, text, text, integer) to service_role;

comment on table private.lab_book_chunks is 'Owner-only excerpts of the owner''s own books (text + page reference). Never public.';
