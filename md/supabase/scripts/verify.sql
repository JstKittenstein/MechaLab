-- Read only. Run after 001-006. Every row should say PASS.
with t(name) as (values ('profiles'),('services'),('portfolio_items'),('inquiries'),('orders'),('quotations'),
  ('quotation_items'),('milestones'),('payments'),('deliverables'),('internal_notes'),('audit_log')),
checks(check_name, ok) as (
  select 'table + RLS: ' || t.name, coalesce(c.relrowsecurity, false)
    from t left join pg_class c on c.oid = to_regclass('public.' || t.name)
  union all
  select 'has policy: ' || t.name,
         exists (select 1 from pg_policies p where p.schemaname = 'public' and p.tablename = t.name) from t
  union all
  select 'no other public table without RLS', not exists (
    select 1 from pg_class c where c.relnamespace = 'public'::regnamespace
      and c.relkind in ('r','p') and not c.relrowsecurity)
  union all
  select 'anon has no write grant', not exists (
    select 1 from t where has_table_privilege('anon', 'public.' || t.name, 'INSERT, UPDATE, DELETE'))
  union all
  select 'anon reads only the catalogue', not exists (
    select 1 from t where t.name not in ('services','portfolio_items')
      and has_table_privilege('anon', 'public.' || t.name, 'SELECT'))
  union all
  select 'anon cannot run client functions', not (
       has_function_privilege('anon', 'public.submit_payment(uuid,bigint,text,text)', 'EXECUTE')
    or has_function_privilege('anon', 'public.respond_to_quotation(uuid,boolean)', 'EXECUTE')
    or has_function_privilege('anon', 'public.claim_guest_inquiries()', 'EXECUTE'))
  union all
  select 'API roles cannot read admin list', not (
       has_table_privilege('anon', 'private.admins', 'SELECT')
    or has_table_privilege('authenticated', 'private.admins', 'SELECT'))
  union all
  select 'signup trigger', exists (select 1 from pg_trigger where tgname = 'on_auth_user_created')
  union all
  select 'private bucket: ' || b, exists (select 1 from storage.buckets where id = b and not public)
    from unnest(array['payment-proofs','deliverables']) b
  union all
  select 'storage policy: ' || p, exists (
    select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects' and policyname = p)
    from unnest(array['proofs_client_insert','proofs_client_read',
                      'deliverables_client_read','admin_all_private_files']) p
  union all
  select '006: quoted trigger', exists (select 1 from pg_trigger where tgname = 'mark_order_quoted')
  union all
  select '006: closed order check', exists (select 1 from pg_proc
    where oid = 'public.respond_to_quotation(uuid,boolean)'::regprocedure and prosrc like '%order is closed%')
  union all
  select 'at least one admin (run make_admin.sql)', exists (select 1 from private.admins)
)
select case when ok then 'PASS' else 'FAIL' end as result, check_name from checks order by ok, check_name;

-- Review by eye: any storage policy you did not expect can widen access.
select policyname, cmd, roles from pg_policies where schemaname = 'storage' and tablename = 'objects' order by 1;
