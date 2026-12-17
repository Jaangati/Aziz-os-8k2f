-- Require a verified session for authenticated Atlas RPCs once a factor is enrolled.
create function atlas_private.require_factor() returns void
language plpgsql security definer set search_path='' as $$
begin
 if auth.uid() is not null and (auth.jwt()->>'aal') is distinct from 'aal2'
 and exists(select from auth.mfa_factors where user_id=auth.uid() and status='verified')
 then raise exception 'Authenticator required' using errcode='42501'; end if;
end $$;
revoke all on function atlas_private.require_factor() from public;
grant execute on function atlas_private.require_factor() to authenticated,anon,service_role;
-- Keep the existing functions' identity, default arguments and grants. Abort on unexpected definitions.
do $migration$
declare f record; n integer:=0;
begin
 for f in select p.oid,p.proname,p.prosrc,l.lanname,p.prosecdef,p.prorettype
 from pg_proc p join pg_language l on l.oid=p.prolang
 where p.pronamespace='public'::regnamespace and p.proname in
 ('atlas_document_delete','atlas_export','atlas_finance','atlas_gateway','atlas_restore_entry','atlas_start_run')
 loop
  if f.lanname<>'sql' or f.prosecdef or f.prorettype<>'jsonb'::regtype or
   trim(f.prosrc) !~ '^select atlas_private\.[a-z_]+\([a-z_, ]+\)$' then
   raise exception 'Unexpected Atlas wrapper %',f.proname;
  end if;
  execute format('create or replace function public.%I(%s) returns jsonb language plpgsql security invoker set search_path='''' as %L',
    f.proname,pg_get_function_arguments(f.oid),
    'begin perform atlas_private.require_factor(); return ('||f.prosrc||'); end;');
  n:=n+1;
 end loop;
 if n<>6 then raise exception 'Incomplete wrapper inventory'; end if;
end $migration$;