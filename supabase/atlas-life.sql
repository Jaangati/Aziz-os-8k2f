-- Additive, independent of ingestion and scheduler writes.
create table atlas_private.life (
 subject text primary key references atlas_private.profiles(subject),
 revision integer not null default 1,
 records jsonb not null check(jsonb_typeof(records)='array' and jsonb_array_length(records)<=5000),
 updated_at timestamptz not null default now()
);
alter table atlas_private.life enable row level security;
revoke all on atlas_private.life from public, anon, authenticated;
create function public.atlas_life(expected integer default null, items jsonb default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare owner_id text := 'supabase:'||auth.uid()::text; result jsonb;
begin
 if auth.uid() is null then raise exception 'Sign in required'; end if;
 perform atlas_private.gateway('',owner_id,'authorize','{}'::jsonb);
 if exists(select from auth.mfa_factors where user_id=auth.uid() and status='verified')
 and (auth.jwt()->>'aal') is distinct from 'aal2' then raise exception 'Authenticator required'; end if;
 if items is not null then
  if expected is null or expected<0 or jsonb_typeof(items)<>'array' or octet_length(items::text)>4194304 then raise exception 'Invalid workspace'; end if;
  if exists(select from jsonb_array_elements(items) x where
    coalesce(x->>'kind','') not in ('asset','debt','investment','saving','link','card','event','health','renewal')
    or coalesce(x->>'title','') !~ '[^[:space:]]' or length(x->>'title')>160
    or (x->>'id')::uuid is null)
    or (select count(distinct (x->>'id')::uuid) from jsonb_array_elements(items) x)<>jsonb_array_length(items)
    then raise exception 'Invalid or duplicate records'; end if;
  if expected=0 then
   insert into atlas_private.life(subject,records) values(owner_id,items) on conflict do nothing;
  else
   update atlas_private.life set records=items,revision=revision+1,updated_at=now() where subject=owner_id and revision=expected;
  end if;
  if not found then raise exception 'Workspace changed. Refresh before saving.' using errcode='40001'; end if;
 end if;
 select jsonb_build_object('revision',revision,'records',records) into result from atlas_private.life where subject=owner_id;
 return coalesce(result,'{"revision":0,"records":[]}'::jsonb);
end $$;
revoke all on function public.atlas_life(integer,jsonb) from public,anon;
grant execute on function public.atlas_life(integer,jsonb) to authenticated;