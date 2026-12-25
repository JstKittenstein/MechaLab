-- Run once, after you have signed up. Replace the email.
do $$
declare uid uuid;
begin
  select id into uid from auth.users
   where lower(email) = lower('REPLACE_WITH_YOUR_EMAIL') and email_confirmed_at is not null;
  if uid is null then raise exception 'No confirmed user with that email'; end if;
  insert into private.admins (user_id) values (uid) on conflict do nothing;
end $$;
