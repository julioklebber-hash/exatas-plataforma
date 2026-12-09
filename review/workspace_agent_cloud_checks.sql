-- Read-only verification, run after applying the migration to the selected project.
-- Counts and permissions only: no learner questions, answers, tokens or credentials.
select jsonb_build_object(
  'topics', (select count(*) from public.lab_theory_topics where published),
  'chunks', (select count(*) from public.lab_theory_chunks),
  'corpusHashes', (select jsonb_agg(distinct corpus_hash) from public.lab_theory_topics),
  'topicsJsonbFingerprint', (select encode(sha256(convert_to(string_agg(topic_id||':'||encode(sha256(convert_to(body::text,'UTF8')),'hex'), E'\n' order by topic_id),'UTF8')),'hex') from public.lab_theory_topics),
  'invalidChunkHashes', (select count(*) from public.lab_theory_chunks where content_hash<>encode(sha256(convert_to(body,'UTF8')),'hex')),
  'requestCount', (select count(*) from private.lab_agent_requests),
  'requestPolicies', (select count(*) from pg_policies where schemaname='private' and tablename='lab_agent_requests'),
  'rls', (select jsonb_agg(jsonb_build_object('schema',n.nspname,'table',c.relname,'enabled',c.relrowsecurity,'forced',c.relforcerowsecurity) order by n.nspname,c.relname)
    from pg_class c join pg_namespace n on n.oid=c.relnamespace
    where (n.nspname='public' and c.relname in ('lab_theory_topics','lab_theory_chunks'))
       or (n.nspname='private' and c.relname in ('lab_tutor_usage','lab_agent_requests'))),
  'requestTableAccess', (select jsonb_agg(jsonb_build_object('role',role_name,
      'select',has_table_privilege(role_name,'private.lab_agent_requests','SELECT'),
      'insert',has_table_privilege(role_name,'private.lab_agent_requests','INSERT'),
      'update',has_table_privilege(role_name,'private.lab_agent_requests','UPDATE'),
      'delete',has_table_privilege(role_name,'private.lab_agent_requests','DELETE')) order by role_name)
    from (values ('anon'),('authenticated'),('service_role')) roles(role_name)),
  'requestRpcAccess', (select jsonb_agg(jsonb_build_object('schema',n.nspname,'name',p.proname,
      'arguments',pg_get_function_identity_arguments(p.oid),'securityDefiner',p.prosecdef,
      'anonExecute',has_function_privilege('anon',p.oid,'EXECUTE'),
      'authenticatedExecute',has_function_privilege('authenticated',p.oid,'EXECUTE'),
      'serviceExecute',has_function_privilege('service_role',p.oid,'EXECUTE')) order by n.nspname,p.proname)
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname in ('public','private') and p.proname like 'lab_agent_%'),
  'theoryBrowserAccess', (select jsonb_agg(jsonb_build_object('role',role_name,'table',table_name,
      'select',has_table_privilege(role_name,table_name,'SELECT'),
      'insert',has_table_privilege(role_name,table_name,'INSERT'),
      'update',has_table_privilege(role_name,table_name,'UPDATE'),
      'delete',has_table_privilege(role_name,table_name,'DELETE')) order by role_name,table_name)
    from (values ('anon'),('authenticated')) roles(role_name)
    cross join (values ('public.lab_theory_topics'),('public.lab_theory_chunks')) tables(table_name))
) as verification;
