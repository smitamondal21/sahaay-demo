-- Sahaay demo: add 12 more fictional FAQs.
-- Safe to run more than once: a question that already exists is skipped.

insert into public.faq_entries (question, answer, is_published)
select new_faq.question, new_faq.answer, true
from (
  values
    ('Can I change my delivery address?',
     'Yes. You can change the address on a demo order until it has been sent.'),
    ('Can I cancel my order?',
     'You can cancel a demo order within 24 hours of placing it.'),
    ('How much does delivery cost?',
     'Standard delivery is free on demo orders over 500 rupees. Otherwise it costs 40 rupees.'),
    ('Do you offer express delivery?',
     'Yes. Express demo orders arrive the next working day for 99 rupees.'),
    ('When will I get my refund?',
     'Refunds take about 5 days after we receive the returned demo item.'),
    ('What if my item arrives damaged?',
     'Tell us within 7 days and we will send a pretend replacement for free.'),
    ('Can I exchange an item for another size?',
     'Yes. You can exchange an unused demo item for another size within 30 days.'),
    ('Which payment methods do you accept?',
     'The demo shop accepts pretend cards, UPI and cash on delivery.'),
    ('How do I use a discount code?',
     'Enter the code at checkout. Try the fictional code DEMO10 for 10% off.'),
    ('Do you sell gift cards?',
     'Yes. Demo gift cards come in values of 500, 1000 and 2000 rupees.'),
    ('Do your products have a warranty?',
     'All demo electronics come with a pretend one-year warranty.'),
    ('Do you deliver to other countries?',
     'Not yet. Demo orders can only be delivered within India.')
) as new_faq (question, answer)
where not exists (
  select 1
  from public.faq_entries as existing
  where existing.question = new_faq.question
);
