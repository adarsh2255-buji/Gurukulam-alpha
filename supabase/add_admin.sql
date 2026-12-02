-- Manually promote an existing Supabase Auth user to Gurukulam Admin.
-- 1. Create the user in Supabase Dashboard -> Authentication -> Users -> Add user
--    (enter email & password and enable Auto Confirm User).
-- 2. Replace the email below and run this script in the SQL Editor.

insert into public.admins (user_id, email, full_name)
select id, email, coalesce(raw_user_meta_data ->> 'full_name', 'Administrator')
from auth.users
where email = 'admin@gurukulam.edu'
on conflict (user_id) do nothing;
