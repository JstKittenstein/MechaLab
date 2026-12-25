-- 006: quotation and order status fixes. Depends on: 001-005.
begin;

-- Closed orders can no longer be accepted or rejected.
create or replace function public.respond_to_quotation(p_quotation uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare q public.quotations; s public.order_status;
begin
  select * into q from public.quotations where id = p_quotation for update;
  if not found or not private.owns_order(q.order_id) or q.status <> 'sent' then
    raise exception 'quotation not available';
  end if;
  select status into s from public.orders where id = q.order_id for update;
  if s in ('cancelled', 'completed') then raise exception 'order is closed'; end if;
  if q.valid_until is not null and q.valid_until < (now() at time zone 'Asia/Jakarta')::date then
    raise exception 'quotation expired';
  end if;
  update public.quotations
     set status = case when p_accept then 'accepted' else 'rejected' end::public.quotation_status
   where id = q.id;
  if p_accept then
    update public.orders set status = 'active' where id = q.order_id and status in ('draft','quoted');
  end if;
end $$;

-- Sending a quotation makes a draft order visible to its client.
create function private.mark_order_quoted() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.orders set status = 'quoted' where id = new.order_id and status = 'draft';
  return null;
end $$;
revoke execute on function private.mark_order_quoted() from public, anon, authenticated;

create trigger mark_order_quoted after update of status on public.quotations
  for each row when (old.status = 'draft' and new.status = 'sent')
  execute function private.mark_order_quoted();

-- Catch up quotations sent before this migration.
update public.orders o set status = 'quoted'
 where o.status = 'draft'
   and exists (select 1 from public.quotations q where q.order_id = o.id and q.status = 'sent');

commit;
