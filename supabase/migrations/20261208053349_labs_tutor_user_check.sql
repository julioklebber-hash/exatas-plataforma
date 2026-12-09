-- Hosted Supabase does not grant service_role SELECT on auth.users, so the
-- quota RPC failed with "permission denied for table users" (HTTP 403) and
-- the tutor answered BUDGET_UNAVAILABLE. The existence check now goes through
-- a narrow SECURITY DEFINER helper in the unexposed private schema; the public
-- RPC itself still runs with the caller's privileges.
create or replace function private.lab_user_exists(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from auth.users where id = p_user_id)
$$;

revoke execute on function private.lab_user_exists(uuid) from public, anon, authenticated;
grant execute on function private.lab_user_exists(uuid) to service_role;

comment on function private.lab_user_exists(uuid) is 'Server-only: true when the Auth user exists. Returns only a boolean.';

create or replace function public.lab_reserve_tutor_request(p_user_id uuid)
returns integer
language plpgsql
set search_path = ''
as $function$
declare
  hour_start timestamptz := date_trunc('hour',now() at time zone 'UTC') at time zone 'UTC';
  day_start timestamptz := date_trunc('day',now() at time zone 'UTC') at time zone 'UTC';
  scope_record record;
  new_count integer;
  hourly_count integer := 0;
begin
  if p_user_id is null or not private.lab_user_exists(p_user_id) then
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
$function$;

revoke execute on function public.lab_reserve_tutor_request(uuid) from public, anon, authenticated;
grant execute on function public.lab_reserve_tutor_request(uuid) to service_role;
