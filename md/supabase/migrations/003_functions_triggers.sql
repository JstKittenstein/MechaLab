-- 003: permission helpers, triggers, client actions. Depends on: 001, 002.
begin;

-- Admin = listed in private.admins AND signed in with MFA (aal2).
create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select auth.jwt()) ->> 'aal', '') = 'aal2'
     and exists (select 1 from private.admins a where a.user_id = (select auth.uid()));
$$;

create function private.owns_order(p_order uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.orders o
                 where o.id = p_order and o.client_id = (select auth.uid()) and o.status <> 'draft');
$$;

-- Profile per auth user. Role is never read from user-editable metadata.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data ->> 'full_name', ''), 120))
  on conflict (id) do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();
insert into public.profiles (id) select id from auth.users on conflict (id) do nothing;

do $$
declare t text;
begin
  foreach t in array array['profiles','services','portfolio_items','inquiries','orders',
                           'quotations','milestones','payments','deliverables'] loop
    execute format('create trigger set_updated_at before update on public.%I
                    for each row execute function private.set_updated_at()', t);
  end loop;
end $$;

-- Quotation totals, and content lock once sent.
create function private.guard_quotation_items() returns trigger
language plpgsql security definer set search_path = '' as $$
declare s public.quotation_status;
begin
  if tg_op in ('UPDATE', 'DELETE') then
    select status into s from public.quotations where id = old.quotation_id for update;
    if s <> 'draft' then raise exception 'quotation is locked'; end if;
  end if;
  if tg_op in ('INSERT', 'UPDATE') then
    select status into s from public.quotations where id = new.quotation_id for update;
    if s <> 'draft' then raise exception 'quotation is locked'; end if;
    return new;
  end if;
  return old;
end $$;
create trigger guard before insert or update or delete on public.quotation_items
  for each row execute function private.guard_quotation_items();

create function private.sync_quotation_total() returns trigger
language plpgsql security definer set search_path = '' as $$
declare q uuid;
begin
  foreach q in array array[
    case when tg_op <> 'INSERT' then old.quotation_id end,
    case when tg_op <> 'DELETE' then new.quotation_id end] loop
    update public.quotations set total_minor =
      (select coalesce(sum(quantity * unit_price_minor), 0) from public.quotation_items where quotation_id = q)
    where id = q and status = 'draft';
  end loop;
  return null;
end $$;
create trigger sync_total after insert or update or delete on public.quotation_items
  for each row execute function private.sync_quotation_total();

create function private.guard_quotation() returns trigger
language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    if new.status <> 'draft' then raise exception 'new quotation must be draft'; end if;
    new.total_minor := 0;
    return new;
  end if;
  if tg_op = 'DELETE' then
    if old.status <> 'draft' then raise exception 'only drafts can be deleted'; end if;
    return old;
  end if;
  if old.status <> 'draft' then
    if (new.order_id, new.version, new.currency, new.total_minor, new.terms, new.valid_until)
       is distinct from
       (old.order_id, old.version, old.currency, old.total_minor, old.terms, old.valid_until) then
      raise exception 'quotation is locked';
    end if;
    if new.status <> old.status
       and not (old.status = 'sent' and new.status in ('accepted','rejected','expired')) then
      raise exception 'invalid status change % -> %', old.status, new.status;
    end if;
  else
    if new.status not in ('draft','sent') then raise exception 'draft can only be sent'; end if;
    -- Never trust a hand-written total.
    select coalesce(sum(quantity * unit_price_minor), 0) into new.total_minor
      from public.quotation_items where quotation_id = old.id;
  end if;
  return new;
end $$;
create trigger guard before insert or update or delete on public.quotations
  for each row execute function private.guard_quotation();

-- Order progress = done milestone weight / total weight.
create function private.stamp_milestone() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.status <> 'done' then new.completed_at := null;
  elsif new.completed_at is null then new.completed_at := now();
  end if;
  return new;
end $$;
create trigger stamp before insert or update on public.milestones
  for each row execute function private.stamp_milestone();

create function private.sync_order_progress() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o uuid;
begin
  foreach o in array array[
    case when tg_op <> 'INSERT' then old.order_id end,
    case when tg_op <> 'DELETE' then new.order_id end] loop
    update public.orders set progress = (
      select coalesce(floor(100.0 * coalesce(sum(weight) filter (where status = 'done'), 0)
                            / nullif(sum(weight), 0)), 0)
      from public.milestones where order_id = o)
    where id = o;
  end loop;
  return null;
end $$;
create trigger sync_progress after insert or update or delete on public.milestones
  for each row execute function private.sync_order_progress();

create function private.write_audit() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_log (actor_id, table_name, row_id, action, old_row, new_row)
  values ((select auth.uid()), tg_table_name,
          case when tg_op = 'DELETE' then old.id else new.id end, tg_op,
          case when tg_op <> 'INSERT' then to_jsonb(old) end,
          case when tg_op <> 'DELETE' then to_jsonb(new) end);
  return null;
end $$;
do $$
declare t text;
begin
  foreach t in array array['orders','quotations','milestones','payments','deliverables'] loop
    execute format('create trigger audit after insert or update or delete on public.%I
                    for each row execute function private.write_audit()', t);
  end loop;
end $$;

-- Client actions. Narrow definer functions instead of broad write policies.
create function public.respond_to_quotation(p_quotation uuid, p_accept boolean) returns void
language plpgsql security definer set search_path = '' as $$
declare q public.quotations;
begin
  select * into q from public.quotations where id = p_quotation for update;
  if not found or not private.owns_order(q.order_id) or q.status <> 'sent' then
    raise exception 'quotation not available';
  end if;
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

create function public.submit_payment(p_order uuid, p_amount bigint, p_method text, p_proof_path text)
returns uuid
language plpgsql security definer set search_path = '' as $$
declare uid uuid := (select auth.uid()); cur public.currency_code; new_id uuid;
begin
  if uid is null or not private.owns_order(p_order) then raise exception 'order not available'; end if;
  select currency into cur from public.orders where id = p_order and status <> 'cancelled';
  if not found then raise exception 'order not available'; end if;
  if p_proof_path is null
     or p_proof_path not like uid::text || '/' || p_order::text || '/%'
     or not exists (select 1 from storage.objects
                    where bucket_id = 'payment-proofs' and name = p_proof_path) then
    raise exception 'invalid proof file';
  end if;
  insert into public.payments (order_id, amount_minor, currency, method, proof_path)
  values (p_order, p_amount, cur, p_method, p_proof_path) returning id into new_id;
  return new_id;
end $$;

-- Attach guest inquiries to an account, only for a confirmed email.
create function public.claim_guest_inquiries() returns integer
language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  update public.inquiries i set client_id = u.id
    from auth.users u
   where u.id = (select auth.uid()) and u.email_confirmed_at is not null
     and i.client_id is null and lower(i.email) = lower(u.email);
  get diagnostics n = row_count;
  return n;
end $$;

revoke execute on all functions in schema private from public, anon, authenticated;
grant usage on schema private to authenticated;
grant execute on function private.is_admin(), private.owns_order(uuid) to authenticated;

revoke execute on function public.respond_to_quotation(uuid, boolean),
  public.submit_payment(uuid, bigint, text, text),
  public.claim_guest_inquiries() from public, anon;
grant execute on function public.respond_to_quotation(uuid, boolean),
  public.submit_payment(uuid, bigint, text, text),
  public.claim_guest_inquiries() to authenticated;

commit;
