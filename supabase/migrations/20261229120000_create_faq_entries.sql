-- Sahaay demo: create the FAQ table and its access rules.
-- Everything here is fictional. This file contains no keys or passwords.
-- Run it once. If any step fails, none of the changes are kept.

begin;

-- 1. Create the table.
create table public.faq_entries (
  id           bigint generated always as identity primary key,
  question     text        not null,
  answer       text        not null,
  is_published boolean     not null default false,
  created_at   timestamptz not null default now()
);

-- 2. Turn on Row Level Security: no rows are visible to visitors
--    unless a policy allows it.
alter table public.faq_entries enable row level security;

-- 3. Remove any default permissions, then give visitors read access only.
--    "anon" is a visitor who is not signed in; "authenticated" is one who is.
revoke all on table public.faq_entries from public, anon, authenticated;
grant select on table public.faq_entries to anon, authenticated;

-- 4. Let visitors read published rows only.
--    There are deliberately no insert, update or delete policies.
create policy "Visitors can read published FAQs"
  on public.faq_entries
  for select
  to anon, authenticated
  using (is_published = true);

-- 5. Add three fictional FAQs.
insert into public.faq_entries (question, answer, is_published)
values
  ('Where is my order?',
   'Demo orders usually arrive in 3 to 5 days. Ask in the chat to see a sample update.',
   true),
  ('How do I return an item?',
   'You can return a demo item within 30 days, as long as it is unused.',
   true),
  ('How do I contact support?',
   'Our pretend support team is available Monday to Friday, 9 am to 5 pm.',
   true);

commit;
