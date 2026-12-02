-- =====================================================================
-- Bazarville Inventory — Supabase setup (v3)
-- Run once in Supabase → SQL Editor. Safe to re-run.
-- Inventory works directly on the website's `products` stock (the same
-- numbers POS and the website use). This adds the stock-change ledger and
-- one atomic function that updates stock + writes the ledger together.
-- Login = the same staff accounts as the website admin panel.
-- =====================================================================

create table if not exists public.inv_stock_log (
  id bigint generated always as identity primary key,
  product_id bigint not null,
  item_key text not null,
  sku text default '',
  item_name text default '',
  type text not null,                 -- IN | OUT | ADJUST
  reason text default '',
  ref text default '',
  delta numeric not null,
  balance_after numeric,
  note text default '',
  by_user text default '',
  created_at timestamptz default now()
);
create index if not exists inv_log_product on public.inv_stock_log(product_id);
create index if not exists inv_log_time on public.inv_stock_log(created_at desc);

alter table public.inv_stock_log enable row level security;
drop policy if exists "staff read log" on public.inv_stock_log;
create policy "staff read log" on public.inv_stock_log for select to authenticated using (true);
-- no insert/update/delete policy: the ledger is written only by inv_apply()

create or replace function public.inv_apply(
  p_product bigint, p_key text, p_type text, p_qty numeric,
  p_reason text default '', p_ref text default '', p_note text default '',
  p_by text default '', p_label text default '', p_sku text default ''
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare cs jsonb; ci jsonb; cur numeric; nv numeric; tot numeric; v record;
begin
  if auth.uid() is null then raise exception 'Please login'; end if;
  if p_type not in ('IN','OUT','ADJUST') then raise exception 'Bad type %', p_type; end if;

  perform 1 from public.products where id = p_product for update;
  if not found then raise exception 'Product not found'; end if;

  select color_images into ci from public.products where id = p_product;
  begin
    execute 'select color_stock from public.products where id = $1' into cs using p_product;
  exception when undefined_column then cs := null;
  end;
  if cs is null or cs = '{}'::jsonb then cs := coalesce(ci->'_stock', '{}'::jsonb); end if;

  cur := case when cs ? p_key then (cs->>p_key)::numeric else null end;
  if p_type = 'IN' then nv := coalesce(cur,0) + abs(p_qty);
  elsif p_type = 'OUT' then
    if cur is null then raise exception 'Stock not set for this variant — use Set count first'; end if;
    nv := cur - abs(p_qty);
  else nv := p_qty; end if;
  if nv < 0 then raise exception 'Not enough stock (have %)', coalesce(cur,0); end if;

  cs := jsonb_set(cs, array[p_key], to_jsonb(round(nv)), true);
  if position('|' in p_key) > 0 then cs := cs - split_part(p_key,'|',1); end if;  -- size-wise replaces colour-wise
  select coalesce(sum((value)::numeric),0) into tot from jsonb_each_text(cs);

  ci := jsonb_set(coalesce(ci,'{}'::jsonb), '{_stock}', cs, true);
  update public.products set color_images = ci, stock = (tot > 0) where id = p_product;
  begin
    execute 'update public.products set color_stock = $1 where id = $2' using cs, p_product;
  exception when undefined_column then null;
  end;

  insert into public.inv_stock_log(product_id,item_key,sku,item_name,type,reason,ref,delta,balance_after,note,by_user)
  values (p_product,p_key,p_sku,p_label,p_type,p_reason,p_ref,round(nv)-coalesce(cur,0),round(nv),p_note,p_by);

  return jsonb_build_object('before', cur, 'after', round(nv));
end $$;

revoke all on function public.inv_apply(bigint,text,text,numeric,text,text,text,text,text,text) from public, anon;
grant execute on function public.inv_apply(bigint,text,text,numeric,text,text,text,text,text,text) to authenticated;
