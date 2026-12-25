-- LOCAL ONLY. Behaviour tests. A = client, B = other client, C = admin.
\set ON_ERROR_STOP on
\set A '00000000-0000-0000-0000-00000000000a'
\set B '00000000-0000-0000-0000-00000000000b'
\set C '00000000-0000-0000-0000-00000000000c'
\set O '10000000-0000-0000-0000-000000000001'
\set Q '20000000-0000-0000-0000-000000000001'
insert into auth.users (id,email,email_confirmed_at) values (:'A','a@x.co',now()),(:'B','b@x.co',now()),(:'C','c@x.co',now());
insert into private.admins values (:'C');
insert into public.orders (id,client_id,title,currency,status) values (:'O',:'A','Game','IDR','quoted');
insert into public.quotations (id,order_id,version,currency) values (:'Q',:'O',1,'IDR');
insert into public.quotation_items (quotation_id,description,quantity,unit_price_minor) values (:'Q','work',2,500);
update public.quotations set total_minor = 1 where id = :'Q';
update public.quotations set status='sent' where id = :'Q';
insert into public.milestones (order_id,title,weight,status) values (:'O','a',1,'done'),(:'O','b',3,'pending');
insert into public.deliverables (order_id,title,storage_path) values (:'O','f', :'O' || '/f.zip');
insert into public.inquiries (name,email,message) values ('g','A@x.co','hi');

create function public.expect_error(q text) returns text language plpgsql as $$
begin execute q; raise exception 'NOT BLOCKED: %', q using errcode = 'P0099';
exception when sqlstate 'P0099' then raise; when others then return 'blocked: ' || sqlerrm; end $$;
grant execute on function public.expect_error(text) to anon, authenticated;
create function public.expect(ok boolean, label text) returns text language plpgsql as $$
begin if ok is not true then raise exception 'FAILED: %', label; end if; return 'ok: ' || label; end $$;
grant execute on function public.expect(boolean,text) to anon, authenticated;

select expect((select status = 'quoted' from orders), 'sending marks order quoted');
select expect((select total_minor = 1000 from quotations), 'total computed, hand edit ignored');
select expect((select progress = 25 from orders), 'progress 25');
select expect_error('update quotation_items set unit_price_minor = 1');

set role anon;
select expect_error('select * from orders');
select expect_error($$insert into inquiries(name,email,message) values ('a','a@b.co','x')$$);
reset role;

select set_config('request.jwt.claims', json_build_object('sub',:'B','aal','aal1')::text, false);
set role authenticated;
select expect((select count(*)=0 from orders) and (select count(*)=0 from quotations) and (select count(*)=0 from milestones), 'other client sees nothing');
select expect_error(format('select submit_payment(%L, 1, %L, %L)', :'O', 'bank', 'x'));
select expect_error(format('select respond_to_quotation(%L, true)', :'Q'));
select expect_error(format('insert into storage.objects(bucket_id,name) values (%L,%L)', 'payment-proofs', :'B' || '/' || :'O' || '/p.png'));
select expect(claim_guest_inquiries() = 0, 'cannot claim others inquiry');
reset role;

select set_config('request.jwt.claims', json_build_object('sub',:'A','aal','aal1')::text, false);
set role authenticated;
select expect((select count(*)=1 from orders), 'owner sees order');
select expect((select count(*)=0 from deliverables), 'unreleased hidden');
select expect(claim_guest_inquiries() = 1, 'claims own guest inquiry');
select expect_error($$insert into orders(title,currency) values ('x','IDR')$$);
select expect_error('update profiles set created_at = now()');
select expect_error($$insert into payments(order_id,amount_minor,currency,method) select id,1,'IDR','x' from orders$$);
insert into storage.objects(bucket_id,name) values ('payment-proofs', :'A' || '/' || :'O' || '/p.png');
select submit_payment(:'O', 500, 'bank', :'A' || '/' || :'O' || '/p.png') is not null as paid;
update payments set status = 'verified';
select expect((select status = 'submitted' from payments), 'client cannot verify');
select respond_to_quotation(:'Q', true);
select expect((select status = 'active' from orders), 'accept activates order');
select expect((select count(*)=0 from audit_log), 'audit hidden from client');
reset role;

select set_config('request.jwt.claims', json_build_object('sub',:'C','aal','aal1')::text, false);
set role authenticated;
select expect((select count(*)=0 from orders), 'admin without MFA sees nothing');
reset role;
select set_config('request.jwt.claims', json_build_object('sub',:'C','aal','aal2')::text, false);
set role authenticated;
update payments set status = 'verified';
select expect((select status='verified' from payments) and (select count(*)>0 from audit_log), 'admin with MFA works');
reset role;

-- Cancelled order: a sent quotation cannot be accepted.
insert into public.orders (id,client_id,title,currency) values ('10000000-0000-0000-0000-000000000002',:'A','x','IDR');
insert into public.quotations (id,order_id,version,currency) values ('20000000-0000-0000-0000-000000000002','10000000-0000-0000-0000-000000000002',1,'IDR');
update public.quotations set status='sent' where id='20000000-0000-0000-0000-000000000002';
update public.orders set status='cancelled' where id='10000000-0000-0000-0000-000000000002';
select set_config('request.jwt.claims', json_build_object('sub',:'A','aal','aal1')::text, false);
set role authenticated;
select expect_error($$select respond_to_quotation('20000000-0000-0000-0000-000000000002', true)$$);
reset role;
