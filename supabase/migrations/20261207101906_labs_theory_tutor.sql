-- Authored lessons are readable only after explicit publication. No PDF storage.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to service_role;

create table public.lab_theory_topics (
  topic_id text primary key check (topic_id ~ '^t_[1-9][0-9]{0,2}$'),
  subject text not null check (subject in ('Matemática','Física','Química','Biologia')),
  title text not null check (length(title) between 1 and 300),
  version integer not null check (version > 0),
  content_hash text not null check (content_hash ~ '^[a-f0-9]{64}$'),
  corpus_hash text not null check (corpus_hash ~ '^[a-f0-9]{64}$'),
  body jsonb not null check (jsonb_typeof(body) = 'object'),
  published boolean not null default false,
  updated_at timestamptz not null default now()
);
create table public.lab_theory_chunks (
  chunk_id text primary key,
  topic_id text not null references public.lab_theory_topics(topic_id) on delete cascade,
  section_id text not null check (section_id ~ '^[a-z0-9_-]+$'),
  heading text not null,
  body text not null check (length(body) between 1 and 10000),
  position integer not null,
  sources jsonb not null check (jsonb_typeof(sources) = 'array'),
  content_hash text not null check (content_hash ~ '^[a-f0-9]{64}$'),
  search_vector tsvector generated always as (
    setweight(to_tsvector('portuguese'::regconfig, heading), 'A') ||
    setweight(to_tsvector('portuguese'::regconfig, body), 'B')
  ) stored,
  unique (topic_id, section_id),
  check (chunk_id = topic_id || ':' || section_id)
);
create index lab_theory_chunks_topic_idx on public.lab_theory_chunks(topic_id,position);
create index lab_theory_chunks_search_idx on public.lab_theory_chunks using gin(search_vector);
create index lab_theory_topics_subject_idx on public.lab_theory_topics(subject) where published;

alter table public.lab_theory_topics enable row level security;
alter table public.lab_theory_topics force row level security;
alter table public.lab_theory_chunks enable row level security;
alter table public.lab_theory_chunks force row level security;
revoke all on public.lab_theory_topics, public.lab_theory_chunks from public, anon, authenticated;
grant select on public.lab_theory_topics, public.lab_theory_chunks to anon, authenticated;
grant select, insert, update, delete on public.lab_theory_topics, public.lab_theory_chunks to service_role;
create policy lab_theory_topics_read on public.lab_theory_topics for select to anon, authenticated using (published);
create policy lab_theory_chunks_read on public.lab_theory_chunks for select to anon, authenticated using (
  exists (select 1 from public.lab_theory_topics t where t.topic_id = lab_theory_chunks.topic_id and t.published)
);

-- A bounded lexical search in Portuguese. The topic is mandatory, so a tutor
-- cannot silently use another course as the source for the current lesson.
create function public.lab_search_theory(p_topic_id text, p_query text, p_limit integer default 7)
returns table(chunk_id text, topic_id text, section_id text, heading text, body text, sources jsonb, rank real)
language sql stable security invoker
set search_path = ''
as $$
  with query as (
    select plainto_tsquery('portuguese'::regconfig, left(coalesce(p_query,''),1600)) as terms
  )
  select c.chunk_id,c.topic_id,c.section_id,c.heading,c.body,c.sources,
    ts_rank_cd(c.search_vector,q.terms) as rank
  from public.lab_theory_chunks c
  join public.lab_theory_topics t on t.topic_id=c.topic_id and t.published
  cross join query q
  where c.topic_id=p_topic_id
  order by (c.search_vector @@ q.terms) desc, rank desc, c.position, c.chunk_id
  limit least(greatest(coalesce(p_limit,7),1),8);
$$;
revoke execute on function public.lab_search_theory(text,text,integer) from public;
grant execute on function public.lab_search_theory(text,text,integer) to anon, authenticated, service_role;

-- Usage counters contain no question text, answer, name or e-mail.
create table private.lab_tutor_usage (
  bucket text not null,
  window_start timestamptz not null,
  used integer not null check (used > 0),
  primary key (bucket,window_start)
);
create index lab_tutor_usage_expiry_idx on private.lab_tutor_usage(window_start);
alter table private.lab_tutor_usage enable row level security;
alter table private.lab_tutor_usage force row level security;
revoke all on private.lab_tutor_usage from public, anon, authenticated;
grant select, insert, update, delete on private.lab_tutor_usage to service_role;

-- Only the server role may reserve a call, after auth/v1/user validated the JWT.
-- This function does not elevate privileges (SECURITY INVOKER).
create function public.lab_reserve_tutor_request(p_user_id uuid)
returns integer language plpgsql volatile security invoker
set search_path = ''
as $$
declare
  hour_start timestamptz := date_trunc('hour',now() at time zone 'UTC') at time zone 'UTC';
  day_start timestamptz := date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
  scope_record record;
  new_count integer;
  hourly_count integer := 0;
begin
  if p_user_id is null or not exists (select 1 from auth.users where id=p_user_id) then
    raise exception 'INVALID_USER' using errcode='22023';
  end if;
  -- Every request acquires buckets in this order. Concurrent calls use an
  -- atomic UPSERT; reaching any ceiling rolls back all reservations.
  for scope_record in
    select * from (values
      (1,'global:day'::text,day_start,2000),
      (2,'user:'||p_user_id::text||':day',day_start,100),
      (3,'user:'||p_user_id::text||':hour',hour_start,20)
    ) as scopes(ordinal,bucket,starts,ceiling) order by ordinal
  loop
    new_count := null;
    insert into private.lab_tutor_usage as usage(bucket,window_start,used)
    values(scope_record.bucket,scope_record.starts,1)
    on conflict (bucket,window_start) do update set used=usage.used+1
    where usage.used < scope_record.ceiling
    returning used into new_count;
    if new_count is null then
      raise exception 'TUTOR_RATE_LIMIT' using errcode='P0001';
    end if;
    if scope_record.ceiling=20 then hourly_count:=new_count; end if;
  end loop;
  delete from private.lab_tutor_usage where window_start < now()-interval '8 days';
  return 20-hourly_count;
end;
$$;
revoke execute on function public.lab_reserve_tutor_request(uuid) from public, anon, authenticated;
grant execute on function public.lab_reserve_tutor_request(uuid) to service_role;

comment on table public.lab_theory_topics is 'Authorial Labs theory; original copyrighted books are not stored here.';
comment on function public.lab_reserve_tutor_request(uuid) is 'Server-only atomic budgets: 20/hour and 100/day per user, 2000/day per project. Calls can incur provider charges; these limits are not a currency spending cap.';
