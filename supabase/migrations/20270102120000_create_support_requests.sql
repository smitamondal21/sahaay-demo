-- Sahaay demo: let logged-in people send support requests and see their own.
-- Run it once. If any step fails, none of the changes are kept.

begin;

-- 1. Create the table. user_id is filled in with whoever is logged in.
create table public.support_requests (
  id         bigint generated always as identity primary key,
  user_id    uuid        not null default auth.uid()
             references auth.users (id) on delete cascade,
  subject    text        not null check (char_length(trim(subject)) between 3 and 100),
  details    text        not null check (char_length(trim(details)) between 3 and 1000),
  status     text        not null default 'Open'
             check (status in ('Open', 'In progress', 'Resolved')),
  created_at timestamptz not null default now()
);

-- Finds one person's requests quickly.
create index support_requests_user_id_idx on public.support_requests (user_id);

-- 2. Lock the table, so nobody sees any rows unless a policy allows it.
alter table public.support_requests enable row level security;

-- 3. Logged-in people can read, and can fill in only the subject and details.
--    They cannot choose the owner or status, or change or delete a request.
--    Visitors who are not logged in get no access at all.
revoke all on table public.support_requests from public, anon, authenticated;
grant select on table public.support_requests to authenticated;
grant insert (subject, details) on table public.support_requests to authenticated;

-- 4. Each person can see and add only their own requests.
create policy "People can read their own requests"
  on public.support_requests
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "People can add their own requests"
  on public.support_requests
  for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

commit;
