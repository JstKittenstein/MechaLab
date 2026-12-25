-- 005: private buckets and object policies. Depends on: 003, 004.
-- payment-proofs : {client_id}/{order_id}/{file}
-- deliverables   : {order_id}/{file}
begin;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('payment-proofs', 'payment-proofs', false, 5242880,
   array['image/jpeg','image/png','image/webp','application/pdf']),
  ('deliverables', 'deliverables', false, 52428800, null)
on conflict (id) do update set public = false,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Clients: upload and read own proofs. No overwrite, no delete.
create policy proofs_client_insert on storage.objects for insert to authenticated
with check (
  bucket_id = 'payment-proofs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
  and array_length(storage.foldername(name), 1) = 2
  and exists (select 1 from public.orders o
              where o.id::text = (storage.foldername(objects.name))[2]
                and o.client_id = (select auth.uid())
                and o.status not in ('draft','cancelled'))
);
create policy proofs_client_read on storage.objects for select to authenticated
using (bucket_id = 'payment-proofs' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Clients: read released deliverables of own orders.
create policy deliverables_client_read on storage.objects for select to authenticated
using (
  bucket_id = 'deliverables'
  and exists (select 1 from public.deliverables d
              where d.storage_path = objects.name and d.is_released and private.owns_order(d.order_id))
);

create policy admin_all_private_files on storage.objects for all to authenticated
using (bucket_id in ('payment-proofs','deliverables') and (select private.is_admin()))
with check (bucket_id in ('payment-proofs','deliverables') and (select private.is_admin()));

commit;
