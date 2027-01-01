-- Run only if the table/function do not already exist.
create table if not exists public.price_monitors (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null unique references public.products(id) on delete cascade,
  torob_product_id uuid not null,
  torob_url text not null,
  last_torob_price bigint,
  enabled boolean not null default true,
  last_checked_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint price_monitors_torob_url_check
    check (torob_url like 'https://torob.com/p/%')
);

alter table public.price_monitors enable row level security;
revoke all on table public.price_monitors from anon, authenticated;
grant all on table public.price_monitors to service_role;

create or replace function public.apply_torob_price_update(
  p_monitor_id uuid,
  p_torob_price bigint
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  m public.price_monitors%rowtype;
  current_product_price bigint;
  delta bigint;
  result_status text;
begin
  if p_torob_price is null or p_torob_price <= 0 then
    raise exception 'Invalid Torob price';
  end if;

  select * into m
  from public.price_monitors
  where id = p_monitor_id and enabled = true
  for update;

  if not found then
    raise exception 'Enabled price monitor not found';
  end if;

  if m.last_torob_price is null then
    update public.price_monitors
       set last_torob_price = p_torob_price,
           last_checked_at = now(),
           last_error = null,
           updated_at = now()
     where id = p_monitor_id;
    return jsonb_build_object(
      'status', 'baseline_set',
      'torob_price', p_torob_price
    );
  end if;

  delta := p_torob_price - m.last_torob_price;

  if delta > 0 then
    update public.products
       set price = price + delta,
           updated_at = now()
     where id = m.product_id
     returning price into current_product_price;

    if not found then
      raise exception 'Linked product not found';
    end if;
    result_status := 'increased';
  elsif delta < 0 then
    select price into current_product_price
    from public.products where id = m.product_id;
    result_status := 'torob_decreased_store_unchanged';
  else
    select price into current_product_price
    from public.products where id = m.product_id;
    result_status := 'unchanged';
  end if;

  update public.price_monitors
     set last_torob_price = p_torob_price,
         last_checked_at = now(),
         last_error = null,
         updated_at = now()
   where id = p_monitor_id;

  return jsonb_build_object(
    'status', result_status,
    'delta', delta,
    'torob_price', p_torob_price,
    'store_price', current_product_price
  );
end;
$$;

revoke all on function public.apply_torob_price_update(uuid, bigint)
  from public, anon, authenticated;
grant execute on function public.apply_torob_price_update(uuid, bigint)
  to service_role;

-- Register the product. Safe to re-run.
insert into public.price_monitors
  (product_id, torob_product_id, torob_url, enabled)
values
  (
    '7128c3fd-d7b8-406b-b431-46d9afd76f43',
    '1069a450-4e35-41dd-a60e-4b89b40507c3',
    'https://torob.com/p/1069a450-4e35-41dd-a60e-4b89b40507c3/مینی-پرینتر-حرارتی/',
    true
  )
on conflict (product_id) do update
set torob_product_id = excluded.torob_product_id,
    torob_url = excluded.torob_url,
    enabled = true,
    updated_at = now();
