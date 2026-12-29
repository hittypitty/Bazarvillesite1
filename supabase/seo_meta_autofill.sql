-- Fills meta_title / meta_description for every product that has none (existing ones are left untouched).
-- Safe to run more than once. Run in Supabase -> SQL Editor.
update public.products p
set
  meta_title = case
    when nullif(btrim(p.meta_title), '') is not null then p.meta_title
    when length(p.name) <= 30 then p.name || ' – Bulk Order with Logo | Bazarville'
    when length(p.name) <= 44 then p.name || ' – Bulk Order | Bazarville'
    else left(p.name, 48) || ' | Bazarville'
  end,
  meta_description = case
    when nullif(btrim(p.meta_description), '') is not null then p.meta_description
    else left(
      p.name || ' for corporate gifting in bulk across India. MOQ ' || greatest(coalesce(p.moq, 1), 1) || ' pcs'
      || case when x.minprice is not null then ', bulk price from ₹' || trim(to_char(x.minprice, 'FM999999990')) || '/pc' else '' end
      || ', logo printing, design proof before dispatch. Get a quote on WhatsApp.',
      155)
  end
from (
  select q.id,
         (select min((t->>'price')::numeric)
            from jsonb_array_elements(case when jsonb_typeof(q.tiers) = 'array' then q.tiers else '[]'::jsonb end) t
           where coalesce((t->>'price')::numeric, 0) > 0) as minprice
  from public.products q
) x
where x.id = p.id
  and (nullif(btrim(p.meta_title), '') is null or nullif(btrim(p.meta_description), '') is null);

-- check the result:
-- select id, name, meta_title, length(meta_title) tl, meta_description, length(meta_description) dl from public.products order by id;
