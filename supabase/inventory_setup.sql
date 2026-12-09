-- =====================================================================
-- Bazarville Inventory + POS — Supabase setup (v4)
-- Run once in Supabase → SQL Editor. Safe to re-run. Nothing is deleted.
-- Works directly on the website's `products` + `orders` tables, so the
-- website, standalone POS and this module always show the same stock.
-- Login = the same staff accounts as the website admin panel.
-- =====================================================================

-- ---------- product columns (thresholds, SKU, SEO) ----------
alter table public.products add column if not exists sku text;
alter table public.products add column if not exists low_threshold integer;
alter table public.products add column if not exists high_threshold integer;
alter table public.products add column if not exists slug text;
alter table public.products add column if not exists meta_title text;
alter table public.products add column if not exists meta_description text;
alter table public.products add column if not exists meta_keywords text;
alter table public.products add column if not exists image_alt text;

-- ---------- vendors ----------
create table if not exists public.inv_vendors (
  id bigint generated always as identity primary key,
  name text not null, contact text default '', phone text default '', email text default '',
  gst text default '', address text default '', notes text default '',
  created_at timestamptz default now()
);
alter table public.inv_vendors enable row level security;
drop policy if exists "staff all vendors" on public.inv_vendors;
create policy "staff all vendors" on public.inv_vendors for all to authenticated using (true) with check (true);

-- ---------- stock ledger ----------
create table if not exists public.inv_stock_log (
  id bigint generated always as identity primary key,
  product_id bigint not null, item_key text not null,
  sku text default '', item_name text default '',
  type text not null,                         -- IN | OUT | ADJUST | RETURN
  reason text default '', ref text default '',
  delta numeric not null, balance_after numeric,
  note text default '', by_user text default '',
  created_at timestamptz default now()
);
alter table public.inv_stock_log add column if not exists category text default '';
alter table public.inv_stock_log add column if not exists variant text default '';
alter table public.inv_stock_log add column if not exists vendor_id bigint;
alter table public.inv_stock_log add column if not exists vendor_name text default '';
alter table public.inv_stock_log add column if not exists unit_cost numeric;
alter table public.inv_stock_log add column if not exists total_cost numeric;
alter table public.inv_stock_log add column if not exists invoice_no text default '';
alter table public.inv_stock_log add column if not exists txn_date date;
alter table public.inv_stock_log add column if not exists issued_to text default '';
alter table public.inv_stock_log add column if not exists issue_type text default '';
alter table public.inv_stock_log add column if not exists amount numeric;      -- refund amount for RETURN
create index if not exists inv_log_product on public.inv_stock_log(product_id);
create index if not exists inv_log_time on public.inv_stock_log(created_at desc);
alter table public.inv_stock_log enable row level security;
drop policy if exists "staff read log" on public.inv_stock_log;
create policy "staff read log" on public.inv_stock_log for select to authenticated using (true);
-- no insert/update/delete policy: the ledger is written only by the functions below

-- ---------- helpers ----------
create or replace function public._inv_read(p_product bigint) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cs jsonb; ci jsonb;
begin
  select color_images into ci from public.products where id = p_product;
  begin execute 'select color_stock from public.products where id = $1' into cs using p_product;
  exception when undefined_column then cs := null; end;
  if cs is null or cs = '{}'::jsonb then cs := coalesce(ci->'_stock', '{}'::jsonb); end if;
  return cs;
end $$;

create or replace function public._inv_commit(p_product bigint, p_cs jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare ci jsonb; tot numeric;
begin
  select coalesce(sum((value)::numeric),0) into tot from jsonb_each_text(p_cs);
  select coalesce(color_images,'{}'::jsonb) into ci from public.products where id = p_product;
  ci := jsonb_set(ci, '{_stock}', p_cs, true);
  update public.products set color_images = ci, stock = (tot > 0) where id = p_product;
  begin execute 'update public.products set color_stock = $1 where id = $2' using p_cs, p_product;
  exception when undefined_column then null; end;
end $$;

-- same key rules as the POS terminal: "<colour>|<size>", "<colour>", "_total"; null = stock not tracked
create or replace function public._inv_key(cs jsonb, p_color text, p_size text) returns text
language plpgsql immutable as $$
declare c text := coalesce(p_color,''); s text := coalesce(p_size,'');
begin
  if s = 'Standard' then s := ''; end if;
  if c <> '' and s <> '' and cs ? (c||'|'||s) then return c||'|'||s; end if;
  if c <> '' and exists (select 1 from jsonb_object_keys(cs) k where k like (c||'|%')) then return null; end if;
  if c <> '' and cs ? c then return c; end if;
  if cs ? '_total' then return '_total'; end if;
  return null;
end $$;

-- ---------- stock change (receive / issue / count) ----------
drop function if exists public.inv_apply(bigint,text,text,numeric,text,text,text,text,text,text);
create or replace function public.inv_apply(
  p_product bigint, p_key text, p_type text, p_qty numeric,
  p_reason text default '', p_ref text default '', p_note text default '',
  p_by text default '', p_label text default '', p_sku text default '',
  p_meta jsonb default '{}'::jsonb
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cs jsonb; cur numeric; nv numeric; pr record;
begin
  if auth.uid() is null then raise exception 'Please login'; end if;
  if p_type not in ('IN','OUT','ADJUST') then raise exception 'Bad type %', p_type; end if;
  perform 1 from public.products where id = p_product for update;
  if not found then raise exception 'Product not found'; end if;
  cs := public._inv_read(p_product);
  cur := case when cs ? p_key then (cs->>p_key)::numeric else null end;
  if p_type = 'IN' then nv := coalesce(cur,0) + abs(p_qty);
  elsif p_type = 'OUT' then
    if cur is null then raise exception 'Stock not set for this variant — use Set count first'; end if;
    nv := cur - abs(p_qty);
  else nv := p_qty; end if;
  if nv < 0 then raise exception 'Not enough stock (have %)', coalesce(cur,0); end if;
  cs := jsonb_set(cs, array[p_key], to_jsonb(round(nv)), true);
  if position('|' in p_key) > 0 then cs := cs - split_part(p_key,'|',1); end if;
  perform public._inv_commit(p_product, cs);
  select cat into pr from public.products where id = p_product;
  insert into public.inv_stock_log(product_id,item_key,sku,item_name,type,reason,ref,delta,balance_after,note,by_user,
      category,variant,vendor_id,vendor_name,unit_cost,total_cost,invoice_no,txn_date,issued_to,issue_type)
  values (p_product,p_key,p_sku,p_label,p_type,p_reason,p_ref,round(nv)-coalesce(cur,0),round(nv),p_note,p_by,
      coalesce(nullif(p_meta->>'category',''), pr.cat, ''), coalesce(p_meta->>'variant',''),
      nullif(p_meta->>'vendor_id','')::bigint, coalesce(p_meta->>'vendor_name',''),
      nullif(p_meta->>'unit_cost','')::numeric, nullif(p_meta->>'total_cost','')::numeric,
      coalesce(p_meta->>'invoice_no',''), nullif(p_meta->>'txn_date','')::date,
      coalesce(p_meta->>'issued_to',''), coalesce(p_meta->>'issue_type',''));
  return jsonb_build_object('before', cur, 'after', round(nv));
end $$;
revoke all on function public.inv_apply(bigint,text,text,numeric,text,text,text,text,text,text,jsonb) from public, anon;
grant execute on function public.inv_apply(bigint,text,text,numeric,text,text,text,text,text,text,jsonb) to authenticated;

-- ---------- POS checkout: bill + stock deduction in ONE transaction ----------
create or replace function public.inv_pos_checkout(
  p_ref text, p_name text, p_phone text, p_items jsonb, p_subtotal numeric, p_pay text, p_notes text
) returns public.orders
language plpgsql security definer set search_path = public as $$
declare r public.orders; it jsonb; cs jsonb; k text; cur numeric; q numeric; pid bigint;
begin
  if auth.uid() is null then raise exception 'Please login'; end if;
  select * into r from public.orders where ref = p_ref;
  if found then return r; end if;                                  -- duplicate submit: return the same bill
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'Cart is empty'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    pid := (it->>'productId')::bigint; q := coalesce((it->>'qty')::numeric, 0);
    if q <= 0 then raise exception 'Bad quantity'; end if;
    perform 1 from public.products where id = pid for update;
    if not found then raise exception 'Product % not found', it->>'name'; end if;
    cs := public._inv_read(pid); k := public._inv_key(cs, it->>'color', it->>'size');
    if k is not null then
      cur := (cs->>k)::numeric;
      if cur - q < 0 then raise exception 'Not enough stock for % (have %)', it->>'name', cur; end if;
      cs := jsonb_set(cs, array[k], to_jsonb(round(cur - q)), true);
      perform public._inv_commit(pid, cs);
    end if;
  end loop;
  insert into public.orders(ref, customer_id, customer_name, customer_phone, customer_email, shipping_address, items, subtotal,
                            status, payment_method, payment_status, notes, source)
  values (p_ref, null, coalesce(nullif(p_name,''), 'Walk-in counter sale'), coalesce(p_phone,''), '', '', p_items, p_subtotal,
          'delivered', coalesce(p_pay,'cash'), 'paid', coalesce(p_notes,''), 'pos')
  returning * into r;
  return r;
end $$;
revoke all on function public.inv_pos_checkout(text,text,text,jsonb,numeric,text,text) from public, anon;
grant execute on function public.inv_pos_checkout(text,text,text,jsonb,numeric,text,text) to authenticated;

-- ---------- POS return / refund: restores stock, reduces the bill, logs it ----------
create or replace function public.inv_pos_return(
  p_order bigint, p_lines jsonb, p_refund numeric, p_note text default '', p_by text default ''
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare o public.orders; items jsonb; ln jsonb; idx int; q numeric; it jsonb; cs jsonb; k text; cur numeric; pid bigint;
        newitems jsonb := '[]'::jsonb; i int := 0; bn text; nm text; ret numeric := 0;
begin
  if auth.uid() is null then raise exception 'Please login'; end if;
  select * into o from public.orders where id = p_order for update;
  if not found then raise exception 'Bill not found'; end if;
  items := coalesce(o.items,'[]'::jsonb);
  bn := coalesce((regexp_match(coalesce(o.notes,''), 'Bill No: (POS-[0-9]+)'))[1], o.ref);
  for it in select * from jsonb_array_elements(items) loop
    q := 0;
    for ln in select * from jsonb_array_elements(p_lines) loop
      if (ln->>'i')::int = i then q := q + coalesce((ln->>'qty')::numeric,0); end if;
    end loop;
    if q < 0 or q > coalesce((it->>'qty')::numeric,0) then raise exception 'Return quantity is more than sold'; end if;
    if q > 0 then
      pid := (it->>'productId')::bigint;
      perform 1 from public.products where id = pid for update;
      if found then
        cs := public._inv_read(pid); k := public._inv_key(cs, it->>'color', it->>'size');
        if k is not null then
          cur := (cs->>k)::numeric; cs := jsonb_set(cs, array[k], to_jsonb(round(cur + q)), true); perform public._inv_commit(pid, cs);
        end if;
        nm := coalesce(it->>'name','Product');
        insert into public.inv_stock_log(product_id,item_key,item_name,type,reason,ref,delta,balance_after,note,by_user,category,amount)
        values (pid, coalesce(k,''), nm, 'RETURN', 'POS return', bn, q, case when k is null then null else round(cur+q) end,
                p_note, p_by, coalesce((select cat from public.products where id = pid),''),
                round(q * coalesce((it->>'price')::numeric,0)));
      end if;
      ret := ret + q * coalesce((it->>'price')::numeric,0);
    end if;
    if coalesce((it->>'qty')::numeric,0) - q > 0 then
      newitems := newitems || jsonb_set(it, '{qty}', to_jsonb(coalesce((it->>'qty')::numeric,0) - q));
    end if;
    i := i + 1;
  end loop;
  update public.orders set items = newitems,
      subtotal = greatest(0, coalesce(subtotal,0) - coalesce(p_refund, ret)),
      notes = coalesce(notes,'') || ' | Return: ₹' || round(coalesce(p_refund, ret)) || case when coalesce(p_note,'')<>'' then ' ('||p_note||')' else '' end,
      updated_at = now()
  where id = p_order;
  return jsonb_build_object('bill', bn, 'refund', coalesce(p_refund, ret));
end $$;
revoke all on function public.inv_pos_return(bigint,jsonb,numeric,text,text) from public, anon;
grant execute on function public.inv_pos_return(bigint,jsonb,numeric,text,text) to authenticated;

-- ---------- product master: thresholds, SKU, category, SEO (whitelisted fields only) ----------
create or replace function public.inv_update_product(p_id bigint, p_patch jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare ci jsonb;
begin
  if auth.uid() is null then raise exception 'Please login'; end if;
  perform 1 from public.products where id = p_id for update;
  if not found then raise exception 'Product not found'; end if;
  if p_patch ? 'name' and btrim(p_patch->>'name') <> '' then update public.products set name = btrim(p_patch->>'name') where id = p_id; end if;
  if p_patch ? 'cat' then update public.products set cat = nullif(btrim(p_patch->>'cat'),'') where id = p_id; end if;
  if p_patch ? 'brand' then update public.products set brand = p_patch->>'brand' where id = p_id; end if;
  if p_patch ? 'sku' then update public.products set sku = nullif(btrim(p_patch->>'sku'),'') where id = p_id; end if;
  if p_patch ? 'low_threshold' then update public.products set low_threshold = nullif(p_patch->>'low_threshold','')::int where id = p_id; end if;
  if p_patch ? 'high_threshold' then update public.products set high_threshold = nullif(p_patch->>'high_threshold','')::int where id = p_id; end if;
  if p_patch ? 'slug' then update public.products set slug = nullif(btrim(p_patch->>'slug'),'') where id = p_id; end if;
  if p_patch ? 'meta_title' then update public.products set meta_title = p_patch->>'meta_title' where id = p_id; end if;
  if p_patch ? 'meta_description' then update public.products set meta_description = p_patch->>'meta_description' where id = p_id; end if;
  if p_patch ? 'meta_keywords' then update public.products set meta_keywords = p_patch->>'meta_keywords' where id = p_id; end if;
  if p_patch ? 'image_alt' then update public.products set image_alt = p_patch->>'image_alt' where id = p_id; end if;
  if p_patch ? 'bazarville' then update public.products set status = case when (p_patch->>'bazarville')::boolean then 'published' else 'draft' end where id = p_id; end if;
  if p_patch ? 'printx' then update public.products set pub_printx = (p_patch->>'printx')::boolean where id = p_id; end if;
  if p_patch ? 'desc' then
    select coalesce(color_images,'{}'::jsonb) into ci from public.products where id = p_id;
    update public.products set color_images = jsonb_set(ci, '{_desc}', to_jsonb(coalesce(p_patch->>'desc','')), true) where id = p_id;
  end if;
end $$;
revoke all on function public.inv_update_product(bigint,jsonb) from public, anon;
grant execute on function public.inv_update_product(bigint,jsonb) to authenticated;

-- ============ v5: publish switches + add product from Inventory ============
-- status = 'published' → visible on the Bazarville website; 'draft' → Inventory/POS only.
alter table public.products add column if not exists pub_printx boolean not null default false;

create or replace function public.inv_create_product(p_patch jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare nid bigint; q int; pr numeric; nm text; st text; imgs jsonb; ci jsonb := '{}'::jsonb;
begin
  if auth.uid() is null then raise exception 'Please login'; end if;
  nm := btrim(coalesce(p_patch->>'name',''));
  if nm = '' then raise exception 'Product name is required'; end if;
  q := nullif(p_patch->>'qty','')::int; pr := nullif(p_patch->>'price','')::numeric;
  st := case when coalesce((p_patch->>'bazarville')::boolean,false) then 'published' else 'draft' end;
  imgs := case when coalesce(p_patch->>'image','') <> '' then jsonb_build_array(p_patch->>'image') else '[]'::jsonb end;
  if coalesce(p_patch->>'desc','') <> '' then ci := jsonb_build_object('_desc', p_patch->>'desc'); end if;
  insert into public.products(name, cat, brand, sku, status, pub_printx, images, tiers, color_images, color_stock, stock, low_threshold, high_threshold, image_alt)
  values (nm, coalesce(nullif(btrim(p_patch->>'cat'),''),'Uncategorised'), coalesce(p_patch->>'brand',''), nullif(btrim(p_patch->>'sku'),''), st,
    coalesce((p_patch->>'printx')::boolean,false), imgs,
    case when pr is not null then jsonb_build_array(jsonb_build_object('min',1,'price',pr)) else '[]'::jsonb end,
    ci, case when q is not null then jsonb_build_object('_total', q) else '{}'::jsonb end, coalesce(q,0) > 0,
    nullif(p_patch->>'low_threshold','')::int, nullif(p_patch->>'high_threshold','')::int, nullif(p_patch->>'image_alt',''))
  returning id into nid;
  return nid;
end $$;
revoke all on function public.inv_create_product(jsonb) from public, anon;
grant execute on function public.inv_create_product(jsonb) to authenticated;

-- v5b: full product upload from Inventory (replaces the basic v5 version)
create or replace function public.inv_create_product(p_patch jsonb) returns bigint
language plpgsql security definer set search_path = public as $$
declare nid bigint; nm text; st text; cs jsonb; tot int;
  arr_prof jsonb; arr_purp jsonb; arr_occ jsonb;
begin
  if auth.uid() is null then raise exception 'Please login'; end if;
  nm := btrim(coalesce(p_patch->>'name',''));
  if nm = '' then raise exception 'Product name is required'; end if;
  st := case when coalesce((p_patch->>'bazarville')::boolean,false) then 'published' else 'draft' end;
  cs := case when jsonb_typeof(p_patch->'color_stock') = 'object' then p_patch->'color_stock' else '{}'::jsonb end;
  select coalesce(sum((value)::numeric),0)::int into tot from jsonb_each_text(cs) where value ~ '^[0-9]+(\.[0-9]+)?$';
  arr_prof := coalesce(case when jsonb_typeof(p_patch->'professions')='array' then p_patch->'professions' end,'[]'::jsonb);
  arr_purp := coalesce(case when jsonb_typeof(p_patch->'purposes')='array' then p_patch->'purposes' end,'[]'::jsonb);
  arr_occ  := coalesce(case when jsonb_typeof(p_patch->'occasions')='array' then p_patch->'occasions' end,'[]'::jsonb);
  insert into public.products(name, cat, brand, sku, status, pub_printx, moq, bulk, trending,
      images, colors, sizes, tiers, print_options, professions, purposes, occasions, profession, purpose, occasion,
      color_images, color_stock, stock, low_threshold, high_threshold, image_alt)
  values (nm, coalesce(nullif(btrim(p_patch->>'cat'),''),'Uncategorised'), coalesce(p_patch->>'brand',''), nullif(btrim(p_patch->>'sku'),''), st,
    coalesce((p_patch->>'printx')::boolean,false), greatest(coalesce(nullif(p_patch->>'moq','')::int,1),1), greatest(coalesce(nullif(p_patch->>'bulk','')::int,1),1),
    coalesce((p_patch->>'trending')::boolean,false),
    coalesce(case when jsonb_typeof(p_patch->'images')='array' then p_patch->'images' end,'[]'::jsonb),
    coalesce(case when jsonb_typeof(p_patch->'colors')='array' then p_patch->'colors' end,'[]'::jsonb),
    coalesce(case when jsonb_typeof(p_patch->'sizes')='array' then p_patch->'sizes' end,'[]'::jsonb),
    coalesce(case when jsonb_typeof(p_patch->'tiers')='array' then p_patch->'tiers' end,'[]'::jsonb),
    coalesce(case when jsonb_typeof(p_patch->'print_options')='array' then p_patch->'print_options' end,'[]'::jsonb),
    arr_prof, arr_purp, arr_occ, coalesce(arr_prof->>0,''), coalesce(arr_purp->>0,''), coalesce(arr_occ->>0,''),
    coalesce(case when jsonb_typeof(p_patch->'color_images')='object' then p_patch->'color_images' end,'{}'::jsonb),
    cs, tot > 0,
    nullif(p_patch->>'low_threshold','')::int, nullif(p_patch->>'high_threshold','')::int, nullif(p_patch->>'image_alt',''))
  returning id into nid;
  return nid;
end $$;
revoke all on function public.inv_create_product(jsonb) from public, anon;
grant execute on function public.inv_create_product(jsonb) to authenticated;

-- v5c: full product edit + delete
-- ---------- product master: thresholds, SKU, category, SEO (whitelisted fields only) ----------
create or replace function public.inv_update_product(p_id bigint, p_patch jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare ci jsonb;
begin
  if auth.uid() is null then raise exception 'Please login'; end if;
  perform 1 from public.products where id = p_id for update;
  if not found then raise exception 'Product not found'; end if;
  if p_patch ? 'name' and btrim(p_patch->>'name') <> '' then update public.products set name = btrim(p_patch->>'name') where id = p_id; end if;
  if p_patch ? 'cat' then update public.products set cat = nullif(btrim(p_patch->>'cat'),'') where id = p_id; end if;
  if p_patch ? 'brand' then update public.products set brand = p_patch->>'brand' where id = p_id; end if;
  if p_patch ? 'sku' then update public.products set sku = nullif(btrim(p_patch->>'sku'),'') where id = p_id; end if;
  if p_patch ? 'low_threshold' then update public.products set low_threshold = nullif(p_patch->>'low_threshold','')::int where id = p_id; end if;
  if p_patch ? 'high_threshold' then update public.products set high_threshold = nullif(p_patch->>'high_threshold','')::int where id = p_id; end if;
  if p_patch ? 'slug' then update public.products set slug = nullif(btrim(p_patch->>'slug'),'') where id = p_id; end if;
  if p_patch ? 'meta_title' then update public.products set meta_title = p_patch->>'meta_title' where id = p_id; end if;
  if p_patch ? 'meta_description' then update public.products set meta_description = p_patch->>'meta_description' where id = p_id; end if;
  if p_patch ? 'meta_keywords' then update public.products set meta_keywords = p_patch->>'meta_keywords' where id = p_id; end if;
  if p_patch ? 'image_alt' then update public.products set image_alt = p_patch->>'image_alt' where id = p_id; end if;
  if p_patch ? 'bazarville' then update public.products set status = case when (p_patch->>'bazarville')::boolean then 'published' else 'draft' end where id = p_id; end if;
  if p_patch ? 'printx' then update public.products set pub_printx = (p_patch->>'printx')::boolean where id = p_id; end if;
  if p_patch ? 'moq' then update public.products set moq = greatest(coalesce(nullif(p_patch->>'moq','')::int,1),1) where id = p_id; end if;
  if p_patch ? 'bulk' then update public.products set bulk = greatest(coalesce(nullif(p_patch->>'bulk','')::int,1),1) where id = p_id; end if;
  if p_patch ? 'trending' then update public.products set trending = coalesce((p_patch->>'trending')::boolean,false) where id = p_id; end if;
  if jsonb_typeof(p_patch->'tiers') = 'array' then update public.products set tiers = p_patch->'tiers' where id = p_id; end if;
  if jsonb_typeof(p_patch->'images') = 'array' then update public.products set images = p_patch->'images' where id = p_id; end if;
  if jsonb_typeof(p_patch->'colors') = 'array' then update public.products set colors = p_patch->'colors' where id = p_id; end if;
  if jsonb_typeof(p_patch->'sizes') = 'array' then update public.products set sizes = p_patch->'sizes' where id = p_id; end if;
  if jsonb_typeof(p_patch->'print_options') = 'array' then update public.products set print_options = p_patch->'print_options' where id = p_id; end if;
  if jsonb_typeof(p_patch->'professions') = 'array' then update public.products set professions = p_patch->'professions', profession = coalesce(p_patch->'professions'->>0,'') where id = p_id; end if;
  if jsonb_typeof(p_patch->'purposes') = 'array' then update public.products set purposes = p_patch->'purposes', purpose = coalesce(p_patch->'purposes'->>0,'') where id = p_id; end if;
  if jsonb_typeof(p_patch->'occasions') = 'array' then update public.products set occasions = p_patch->'occasions', occasion = coalesce(p_patch->'occasions'->>0,'') where id = p_id; end if;
  if jsonb_typeof(p_patch->'color_map') = 'object' then
    select coalesce(color_images,'{}'::jsonb) into ci from public.products where id = p_id;
    select coalesce(jsonb_object_agg(key, value), '{}'::jsonb) into ci from jsonb_each(ci) where left(key,1) = '_';
    ci := ci || (p_patch->'color_map');
    if jsonb_typeof(p_patch->'color_names') = 'object' and p_patch->'color_names' <> '{}'::jsonb then ci := jsonb_set(ci, '{_names}', p_patch->'color_names', true); else ci := ci - '_names'; end if;
    update public.products set color_images = ci where id = p_id;
  end if;
  if p_patch ? 'desc' then
    select coalesce(color_images,'{}'::jsonb) into ci from public.products where id = p_id;
    update public.products set color_images = jsonb_set(ci, '{_desc}', to_jsonb(coalesce(p_patch->>'desc','')), true) where id = p_id;
  end if;
end $$;
revoke all on function public.inv_update_product(bigint,jsonb) from public, anon;
grant execute on function public.inv_update_product(bigint,jsonb) to authenticated;

create or replace function public.inv_delete_product(p_id bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please login'; end if;
  if not public.has_perm('products') then raise exception 'You do not have permission to delete products'; end if;
  delete from public.products where id = p_id;
  if not found then raise exception 'Product not found'; end if;
end $$;
revoke all on function public.inv_delete_product(bigint) from public, anon;
grant execute on function public.inv_delete_product(bigint) to authenticated;

-- v6: per-variant low/high thresholds
alter table public.products add column if not exists variant_thresholds jsonb not null default '{}'::jsonb;
create or replace function public.inv_set_variant_thresholds(p_id bigint, p_map jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare cur jsonb; k text; v jsonb; e jsonb;
begin
  if auth.uid() is null then raise exception 'Please login'; end if;
  if jsonb_typeof(p_map) <> 'object' then raise exception 'Invalid thresholds'; end if;
  select coalesce(variant_thresholds,'{}'::jsonb) into cur from public.products where id = p_id for update;
  if not found then raise exception 'Product not found'; end if;
  for k, v in select key, value from jsonb_each(p_map) loop
    e := coalesce(cur->k,'{}'::jsonb);
    if v ? 'low' then e := case when jsonb_typeof(v->'low')='null' or coalesce(v->>'low','')='' then e - 'low' else jsonb_set(e,'{low}',to_jsonb((v->>'low')::int)) end; end if;
    if v ? 'high' then e := case when jsonb_typeof(v->'high')='null' or coalesce(v->>'high','')='' then e - 'high' else jsonb_set(e,'{high}',to_jsonb((v->>'high')::int)) end; end if;
    cur := case when e = '{}'::jsonb then cur - k else jsonb_set(cur, array[k], e) end;
  end loop;
  update public.products set variant_thresholds = cur where id = p_id;
end $$;
revoke all on function public.inv_set_variant_thresholds(bigint,jsonb) from public, anon;
grant execute on function public.inv_set_variant_thresholds(bigint,jsonb) to authenticated;
