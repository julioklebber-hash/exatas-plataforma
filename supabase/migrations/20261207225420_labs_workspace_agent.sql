-- Asynchronous workspace-agent requests. No provider credential is stored.
create table private.lab_agent_requests (
  request_id uuid primary key check (request_id::text ~ '^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  topic_id text not null references public.lab_theory_topics(topic_id) on delete cascade,
  corpus_hash text not null check (corpus_hash ~ '^[a-f0-9]{64}$'),
  input_hash text not null check (input_hash ~ '^[a-f0-9]{64}$'),
  input jsonb not null check (jsonb_typeof(input)='object' and octet_length(input::text)<=18000),
  chunks jsonb not null check (jsonb_typeof(chunks)='array' and jsonb_array_length(chunks) between 1 and 7 and octet_length(chunks::text)<=262144),
  delivery_token_hash text not null check (delivery_token_hash ~ '^[a-f0-9]{64}$'),
  trigger_id text not null check (trigger_id ~ '^agtch_[a-zA-Z0-9_-]{1,128}$'),
  state text not null default 'created' check (state in ('created','dispatching','dispatch_unknown','queued','in_progress','suspended','awaiting_delivery','completed','failed','expired')),
  provider_run_id text check (provider_run_id ~ '^apirun_[a-zA-Z0-9_-]{1,193}$'),
  error_code text check (error_code in ('REQUEST_EXPIRED','AGENT_TRIGGER_REJECTED','AGENT_RUN_FAILED','DELIVERY_TOKEN_CHANGED','AGENT_CONFIGURATION_CHANGED','AGENT_DISPATCH_UNCERTAIN')),
  result jsonb check (jsonb_typeof(result)='object' and octet_length(result::text)<=262144),
  result_hash text check (result_hash ~ '^[a-f0-9]{64}$'),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now()+interval '30 minutes'),
  purge_after timestamptz not null default (now()+interval '24 hours'),
  dispatch_lease_until timestamptz,
  check (expires_at > created_at and purge_after > expires_at),
  check ((state='completed') = (result is not null and result_hash is not null))
);
create index lab_agent_requests_owner_latest_idx on private.lab_agent_requests(user_id,topic_id,corpus_hash,created_at desc,request_id);
create index lab_agent_requests_purge_idx on private.lab_agent_requests(purge_after);
alter table private.lab_agent_requests enable row level security;
alter table private.lab_agent_requests force row level security;
revoke all on private.lab_agent_requests from public,anon,authenticated;
grant select,insert,update,delete on private.lab_agent_requests to service_role;

-- Cleanup runs on application operations, not on a claimed background schedule.
create function private.lab_agent_housekeeping() returns void
language plpgsql volatile security invoker set search_path='' as $$
begin
  delete from private.lab_agent_requests where purge_after<=clock_timestamp();
  update private.lab_agent_requests set state='expired',error_code='REQUEST_EXPIRED',dispatch_lease_until=null
    where expires_at<=clock_timestamp() and state not in ('completed','failed','expired');
end;
$$;
revoke execute on function private.lab_agent_housekeeping() from public,anon,authenticated;
grant execute on function private.lab_agent_housekeeping() to service_role;

create function public.lab_agent_begin_request(
  p_user_id uuid,p_request_id uuid,p_topic_id text,p_corpus_hash text,p_input_hash text,
  p_input jsonb,p_chunks jsonb,p_delivery_token_hash text,p_trigger_id text
) returns jsonb language plpgsql volatile security invoker set search_path='' as $$
declare r private.lab_agent_requests%rowtype;
begin
  perform private.lab_agent_housekeeping();
  if p_user_id is null or p_request_id is null or p_request_id::text !~ '^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$' or p_topic_id is null or p_topic_id !~ '^t_[1-9][0-9]{0,2}$'
    or p_corpus_hash is null or p_corpus_hash !~ '^[a-f0-9]{64}$' or p_input_hash is null or p_input_hash !~ '^[a-f0-9]{64}$'
    or p_delivery_token_hash is null or p_delivery_token_hash !~ '^[a-f0-9]{64}$'
    or p_trigger_id is null or p_trigger_id !~ '^agtch_[a-zA-Z0-9_-]{1,128}$'
    or p_input is null or jsonb_typeof(p_input)<>'object' or octet_length(p_input::text)>18000
    or p_input->>'topicId' is distinct from p_topic_id or p_input->>'corpusHash' is distinct from p_corpus_hash
    or p_chunks is null or jsonb_typeof(p_chunks)<>'array' then
    raise exception 'INVALID_AGENT_REQUEST' using errcode='P0001';
  end if;
  if jsonb_array_length(p_chunks) not between 1 and 7 or octet_length(p_chunks::text)>262144 then
    raise exception 'INVALID_AGENT_REQUEST' using errcode='P0001';
  end if;
  if exists(select 1 from jsonb_array_elements(p_chunks) c where jsonb_typeof(c)<>'object'
      or c->>'topic_id' is distinct from p_topic_id or c->>'chunk_id' is distinct from p_topic_id||':'||(c->>'section_id')
      or coalesce(length(c->>'body'),0)=0) then
    raise exception 'INVALID_AGENT_REQUEST' using errcode='P0001';
  end if;
  -- Lock even when the UUID has no row yet: concurrent first creates reserve once.
  perform pg_advisory_xact_lock(hashtextextended(p_request_id::text,0));
  select * into r from private.lab_agent_requests where request_id=p_request_id for update;
  if found then
    if r.user_id<>p_user_id or r.topic_id<>p_topic_id or r.corpus_hash<>p_corpus_hash
      or r.input_hash<>p_input_hash or r.input is distinct from p_input then
      raise exception 'REQUEST_CONFLICT' using errcode='P0001';
    end if;
    if r.expires_at<=clock_timestamp() and r.state not in ('completed','failed','expired') then
      update private.lab_agent_requests set state='expired',error_code='REQUEST_EXPIRED',dispatch_lease_until=null where request_id=p_request_id returning * into r;
    end if;
    return jsonb_build_object('created',false,'request',to_jsonb(r));
  end if;
  if not exists(select 1 from public.lab_theory_topics where topic_id=p_topic_id and published and corpus_hash=p_corpus_hash) then
    raise exception 'CORPUS_MISMATCH' using errcode='P0001';
  end if;
  perform public.lab_reserve_tutor_request(p_user_id);
  insert into private.lab_agent_requests(request_id,user_id,topic_id,corpus_hash,input_hash,input,chunks,delivery_token_hash,trigger_id)
    values(p_request_id,p_user_id,p_topic_id,p_corpus_hash,p_input_hash,p_input,p_chunks,p_delivery_token_hash,p_trigger_id)
    returning * into r;
  return jsonb_build_object('created',true,'request',to_jsonb(r));
end;
$$;

create function public.lab_agent_get_request(p_user_id uuid,p_request_id uuid) returns jsonb
language plpgsql volatile security invoker set search_path='' as $$
declare r private.lab_agent_requests%rowtype;
begin
  perform private.lab_agent_housekeeping();
  select * into r from private.lab_agent_requests where request_id=p_request_id and user_id=p_user_id;
  if not found then raise exception 'REQUEST_NOT_FOUND' using errcode='P0001'; end if;
  return to_jsonb(r);
end;
$$;

create function public.lab_agent_latest_request(p_user_id uuid,p_topic_id text,p_corpus_hash text) returns jsonb
language plpgsql volatile security invoker set search_path='' as $$
declare r private.lab_agent_requests%rowtype;
begin
  perform private.lab_agent_housekeeping();
  select * into r from private.lab_agent_requests where user_id=p_user_id and topic_id=p_topic_id and corpus_hash=p_corpus_hash
    order by created_at desc,request_id desc limit 1;
  if not found then return null; end if;
  return to_jsonb(r);
end;
$$;

create function public.lab_agent_claim_dispatch(p_user_id uuid,p_request_id uuid) returns jsonb
language plpgsql volatile security invoker set search_path='' as $$
declare r private.lab_agent_requests%rowtype;
begin
  perform private.lab_agent_housekeeping();
  select * into r from private.lab_agent_requests where request_id=p_request_id and user_id=p_user_id for update;
  if not found then raise exception 'REQUEST_NOT_FOUND' using errcode='P0001'; end if;
  if r.expires_at<=clock_timestamp() and r.state not in ('completed','failed','expired') then
    update private.lab_agent_requests set state='expired',error_code='REQUEST_EXPIRED',dispatch_lease_until=null where request_id=p_request_id returning * into r;
  end if;
  if r.provider_run_id is null and (r.state in ('created','dispatch_unknown') or
      (r.state='dispatching' and r.dispatch_lease_until<=clock_timestamp())) then
    update private.lab_agent_requests set state='dispatching',error_code=null,dispatch_lease_until=clock_timestamp()+interval '30 seconds'
      where request_id=p_request_id returning * into r;
    return jsonb_build_object('claimed',true,'request',to_jsonb(r));
  end if;
  return jsonb_build_object('claimed',false,'request',to_jsonb(r));
end;
$$;

create function public.lab_agent_update_request(p_user_id uuid,p_request_id uuid,p_state text,p_provider_run_id text default null,p_error_code text default null) returns jsonb
language plpgsql volatile security invoker set search_path='' as $$
declare r private.lab_agent_requests%rowtype; target text:=p_state;
begin
  perform private.lab_agent_housekeeping();
  select * into r from private.lab_agent_requests where request_id=p_request_id and user_id=p_user_id for update;
  if not found then raise exception 'REQUEST_NOT_FOUND' using errcode='P0001'; end if;
  if r.expires_at<=clock_timestamp() and r.state not in ('completed','failed','expired') then
    update private.lab_agent_requests set state='expired',error_code='REQUEST_EXPIRED',dispatch_lease_until=null where request_id=p_request_id returning * into r;
  end if;
  if r.state in ('completed','failed','expired') then return to_jsonb(r); end if;
  if target='completed' then target:='awaiting_delivery'; end if;
  if target is null or target not in ('dispatch_unknown','queued','in_progress','suspended','awaiting_delivery','failed')
    or (p_provider_run_id is not null and p_provider_run_id !~ '^apirun_[a-zA-Z0-9_-]{1,193}$')
    or (p_error_code is not null and p_error_code not in ('AGENT_TRIGGER_REJECTED','AGENT_RUN_FAILED','DELIVERY_TOKEN_CHANGED','AGENT_CONFIGURATION_CHANGED','AGENT_DISPATCH_UNCERTAIN')) then
    raise exception 'INVALID_AGENT_STATE' using errcode='P0001';
  end if;
  if r.provider_run_id is not null and p_provider_run_id is not null and r.provider_run_id<>p_provider_run_id then
    raise exception 'REQUEST_CONFLICT' using errcode='P0001';
  end if;
  -- Stale dispatch/poll responses must never move a confirmed run backwards.
  if (target='dispatch_unknown' and (r.provider_run_id is not null or r.state not in ('created','dispatching','dispatch_unknown')))
    or (target='queued' and r.state in ('in_progress','suspended','awaiting_delivery'))
    or (target in ('in_progress','suspended') and r.state='awaiting_delivery') then
    return to_jsonb(r);
  end if;
  if target in ('queued','in_progress','suspended','awaiting_delivery') and coalesce(p_provider_run_id,r.provider_run_id) is null then
    raise exception 'INVALID_AGENT_STATE' using errcode='P0001';
  end if;
  if target='failed' and p_error_code is null then raise exception 'INVALID_AGENT_STATE' using errcode='P0001'; end if;
  update private.lab_agent_requests set state=target,provider_run_id=coalesce(provider_run_id,p_provider_run_id),
    error_code=case when target in ('failed','dispatch_unknown') then p_error_code else null end,dispatch_lease_until=null
    where request_id=p_request_id returning * into r;
  return to_jsonb(r);
end;
$$;

create function public.lab_agent_get_delivery(p_request_id uuid,p_delivery_token_hash text) returns jsonb
language plpgsql volatile security invoker set search_path='' as $$
declare r private.lab_agent_requests%rowtype;
begin
  perform private.lab_agent_housekeeping();
  select * into r from private.lab_agent_requests where request_id=p_request_id and delivery_token_hash=p_delivery_token_hash
    and expires_at>clock_timestamp() and state not in ('created','failed','expired');
  if not found then raise exception 'DELIVERY_NOT_AUTHORIZED' using errcode='P0001'; end if;
  return to_jsonb(r);
end;
$$;

create function public.lab_agent_complete_request(p_request_id uuid,p_delivery_token_hash text,p_result jsonb,p_result_hash text) returns jsonb
language plpgsql volatile security invoker set search_path='' as $$
declare r private.lab_agent_requests%rowtype;
begin
  perform private.lab_agent_housekeeping();
  select * into r from private.lab_agent_requests where request_id=p_request_id and delivery_token_hash=p_delivery_token_hash for update;
  if not found then raise exception 'DELIVERY_NOT_AUTHORIZED' using errcode='P0001'; end if;
  -- now() is the transaction start: recheck wall-clock time after the row lock.
  if r.expires_at<=clock_timestamp() or r.state in ('created','failed','expired') then
    raise exception 'DELIVERY_NOT_AUTHORIZED' using errcode='P0001';
  end if;
  if p_result is null or jsonb_typeof(p_result)<>'object' or octet_length(p_result::text)>262144
    or p_result_hash is null or p_result_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'INVALID_AGENT_RESULT' using errcode='P0001';
  end if;
  if r.state='completed' then
    if r.result_hash<>p_result_hash or r.result is distinct from p_result then
      raise exception 'DELIVERY_CONFLICT' using errcode='P0001';
    end if;
    return to_jsonb(r)||jsonb_build_object('already_saved',true);
  end if;
  update private.lab_agent_requests set state='completed',result=p_result,result_hash=p_result_hash,error_code=null,dispatch_lease_until=null
    where request_id=p_request_id returning * into r;
  return to_jsonb(r)||jsonb_build_object('already_saved',false);
end;
$$;

revoke execute on function public.lab_agent_begin_request(uuid,uuid,text,text,text,jsonb,jsonb,text,text) from public,anon,authenticated;
revoke execute on function public.lab_agent_get_request(uuid,uuid) from public,anon,authenticated;
revoke execute on function public.lab_agent_latest_request(uuid,text,text) from public,anon,authenticated;
revoke execute on function public.lab_agent_claim_dispatch(uuid,uuid) from public,anon,authenticated;
revoke execute on function public.lab_agent_update_request(uuid,uuid,text,text,text) from public,anon,authenticated;
revoke execute on function public.lab_agent_get_delivery(uuid,text) from public,anon,authenticated;
revoke execute on function public.lab_agent_complete_request(uuid,text,jsonb,text) from public,anon,authenticated;
grant execute on function public.lab_agent_begin_request(uuid,uuid,text,text,text,jsonb,jsonb,text,text) to service_role;
grant execute on function public.lab_agent_get_request(uuid,uuid) to service_role;
grant execute on function public.lab_agent_latest_request(uuid,text,text) to service_role;
grant execute on function public.lab_agent_claim_dispatch(uuid,uuid) to service_role;
grant execute on function public.lab_agent_update_request(uuid,uuid,text,text,text) to service_role;
grant execute on function public.lab_agent_get_delivery(uuid,text) to service_role;
grant execute on function public.lab_agent_complete_request(uuid,text,jsonb,text) to service_role;

comment on table private.lab_agent_requests is 'Short-lived authored tutor context. Only a delivery-token hash is stored. Execution expires after 30 minutes; application operations purge rows after 24 hours; no scheduled purge is implied.';
