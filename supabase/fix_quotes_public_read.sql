-- SECURITY FIX: the quotes table was readable by anyone who has the (public) anon key,
-- which exposes every customer's name, phone, email and prices.
-- After this, a quote can only be fetched one at a time by its reference, or by an admin.
create or replace function public.get_quote_by_ref(p_ref text)
returns setof public.quotes
language sql
security definer
set search_path = public
as $$
  select * from public.quotes where ref = p_ref limit 1;
$$;
revoke all on function public.get_quote_by_ref(text) from public;
grant execute on function public.get_quote_by_ref(text) to anon, authenticated;

drop policy if exists "Public read quotes by ref" on public.quotes;
-- admins keep full access through the existing "Admins write quotes" (for all) policy.
