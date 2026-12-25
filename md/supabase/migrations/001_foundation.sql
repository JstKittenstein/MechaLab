-- 001: private schema, enums, shared trigger function. Depends on: nothing.
begin;

create schema if not exists private;
revoke all on schema private from public;

-- New objects get no API access unless granted explicitly.
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges revoke execute on functions from public;
alter default privileges in schema public revoke execute on functions from anon, authenticated;

create type public.currency_code    as enum ('IDR', 'USD');
create type public.inquiry_status   as enum ('new', 'in_review', 'converted', 'closed', 'spam');
create type public.order_status     as enum ('draft', 'quoted', 'active', 'on_hold', 'delivered', 'completed', 'cancelled');
create type public.quotation_status as enum ('draft', 'sent', 'accepted', 'rejected', 'expired');
create type public.milestone_status as enum ('pending', 'in_progress', 'done');
create type public.payment_status   as enum ('submitted', 'verified', 'rejected');

create function private.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

commit;
