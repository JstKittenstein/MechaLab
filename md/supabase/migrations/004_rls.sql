-- 004: grants and row level security. Depends on: 003.
begin;

grant usage on schema public to anon, authenticated, service_role;

do $$
declare t text;
begin
  foreach t in array array['profiles','services','portfolio_items','inquiries','orders','quotations',
    'quotation_items','milestones','payments','deliverables','internal_notes','audit_log'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
  -- Full admin access (rows still gated by is_admin).
  foreach t in array array['services','portfolio_items','inquiries','orders','quotations',
    'quotation_items','milestones','payments','deliverables','internal_notes'] loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('create policy admin_all on public.%I for all to authenticated
                    using ((select private.is_admin())) with check ((select private.is_admin()))', t);
  end loop;
end $$;
grant usage on all sequences in schema public to service_role;

-- Public catalogue
grant select on public.services, public.portfolio_items to anon;
create policy published_read on public.services for select to anon, authenticated using (is_published);
create policy published_read on public.portfolio_items for select to anon, authenticated using (is_published);

-- Profiles: own row; only safe columns are writable. No client insert or delete.
grant select on public.profiles to authenticated;
grant update (full_name, locale, roblox_username, discord_handle) on public.profiles to authenticated;
create policy own_or_admin_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select private.is_admin()));
create policy own_update on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Clients: read only, own rows. Guest and client inquiries are inserted by the server.
create policy own_read on public.inquiries for select to authenticated
  using (client_id = (select auth.uid()));
create policy own_read on public.orders for select to authenticated
  using (client_id = (select auth.uid()) and status <> 'draft');
create policy own_read on public.quotations for select to authenticated
  using (status <> 'draft' and private.owns_order(order_id));
create policy own_read on public.quotation_items for select to authenticated
  using (exists (select 1 from public.quotations q
                 where q.id = quotation_id and q.status <> 'draft' and private.owns_order(q.order_id)));
create policy own_read on public.milestones for select to authenticated
  using (private.owns_order(order_id));
create policy own_read on public.payments for select to authenticated
  using (private.owns_order(order_id));
create policy own_read on public.deliverables for select to authenticated
  using (is_released and private.owns_order(order_id));

-- Audit log: admin read only. Rows are written by trigger.
grant select on public.audit_log to authenticated;
create policy admin_read on public.audit_log for select to authenticated
  using ((select private.is_admin()));

commit;
