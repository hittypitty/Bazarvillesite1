-- SECURITY FIX: anyone can place an order / send an enquiry / sign up, and the admin panel shows
-- those names, phones, addresses and item names as HTML. Someone could type <script> or
-- <img onerror=...> as their name and it would run inside the admin's browser (stored XSS).
-- This trigger turns every < and > in new rows into &lt; and &gt;, in the database itself,
-- so it also stops people who call the Supabase API directly. Safe to run more than once.
create or replace function public.escape_angle_brackets()
returns trigger
language plpgsql
as $$
begin
  new := jsonb_populate_record(
    new,
    replace(replace(to_jsonb(new)::text, '<', '&lt;'), '>', '&gt;')::jsonb
  );
  return new;
end;
$$;

drop trigger if exists trg_escape_orders on public.orders;
create trigger trg_escape_orders before insert or update on public.orders
  for each row execute function public.escape_angle_brackets();

drop trigger if exists trg_escape_enquiries on public.enquiries;
create trigger trg_escape_enquiries before insert or update on public.enquiries
  for each row execute function public.escape_angle_brackets();

drop trigger if exists trg_escape_customers on public.customers;
create trigger trg_escape_customers before insert or update on public.customers
  for each row execute function public.escape_angle_brackets();

-- quick self-test (should return the text with &lt; and &gt;):
-- insert into public.enquiries (ref, name, phone, product_name) values ('TEST1','<b>x</b>','9999999999','t') returning name;
-- delete from public.enquiries where ref='TEST1';
