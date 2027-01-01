-- Add Basalam as an independent optional reference source.
-- Safe to re-run. Does not assign a product URL or reset any stored baseline.
alter table public.price_monitors
  add column if not exists basalam_url text,
  add column if not exists last_basalam_price bigint;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conname = 'price_monitors_basalam_url_check'
      and conrelid = 'public.price_monitors'::regclass
  ) then
    alter table public.price_monitors
      add constraint price_monitors_basalam_url_check
      check (basalam_url is null or basalam_url like 'https://basalam.com/%/product/%');
  end if;
end $$;

create or replace function public.apply_basalam_price_update(
  p_monitor_id uuid,
  p_basalam_price bigint
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  m public.price_monitors%rowtype;
  current_sale_price bigint;
  new_sale_price bigint;
  delta bigint;
  result_status text;
begin
  if p_basalam_price is null or p_basalam_price <= 0 then
    raise exception 'Invalid Basalam price';
  end if;

  select * into m
  from public.price_monitors
  where id = p_monitor_id and enabled = true
  for update;

  if not found or m.basalam_url is null then
    raise exception 'Enabled Basalam monitor not found';
  end if;

  if m.last_basalam_price is null then
    update public.price_monitors
       set last_basalam_price = p_basalam_price,
           last_checked_at = now(),
           last_error = null,
           updated_at = now()
     where id = p_monitor_id;
    return jsonb_build_object(
      'status', 'baseline_set',
      'basalam_price', p_basalam_price
    );
  end if;

  delta := p_basalam_price - m.last_basalam_price;

  select nullif(substring(specs from '\[\[SALE\]\][[:space:]]*([0-9]+)[[:space:]]*\[\[/SALE\]\]'), '')::bigint
    into current_sale_price
  from public.products
  where id = m.product_id
  for update;

  if not found then
    raise exception 'Linked product not found';
  end if;

  if current_sale_price is null then
    raise exception 'Linked product has no valid [[SALE]] price marker in products.specs';
  end if;

  if delta > 0 then
    new_sale_price := current_sale_price + delta;
    update public.products
       set specs = regexp_replace(
             specs,
             '(\[\[SALE\]\][[:space:]]*)[0-9]+([[:space:]]*\[\[/SALE\]\])',
             '\1' || new_sale_price::text || '\2'
           ),
           updated_at = now()
     where id = m.product_id;
    result_status := 'increased';
  elsif delta < 0 then
    new_sale_price := current_sale_price;
    result_status := 'basalam_decreased_store_unchanged';
  else
    new_sale_price := current_sale_price;
    result_status := 'unchanged';
  end if;

  update public.price_monitors
     set last_basalam_price = p_basalam_price,
         last_checked_at = now(),
         last_error = null,
         updated_at = now()
   where id = p_monitor_id;

  return jsonb_build_object(
    'status', result_status,
    'delta', delta,
    'basalam_price', p_basalam_price,
    'store_sale_price', new_sale_price
  );
end;
$$;

revoke all on function public.apply_basalam_price_update(uuid, bigint)
  from public, anon, authenticated;
grant execute on function public.apply_basalam_price_update(uuid, bigint)
  to service_role;
