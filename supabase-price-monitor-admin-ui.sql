-- Drup Shop: secure admin UI access to price monitor configuration.
-- Run once in Supabase SQL Editor. Does not expose service_role to the browser.

alter table public.price_monitors
  alter column torob_url drop not null,
  alter column torob_product_id drop not null;

-- A product may be monitored by Torob, Basalam, or both.
alter table public.price_monitors
  drop constraint if exists price_monitors_torob_url_check;
alter table public.price_monitors
  add constraint price_monitors_torob_url_check
  check (torob_url is null or torob_url like 'https://torob.com/p/%');

create or replace function public.admin_list_price_monitors()
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  result jsonb;
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'mohammadtaha2009haj@gmail.com' then
    raise exception 'not authorized';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', pm.id,
    'product_id', pm.product_id,
    'product_name', p.name,
    'product_code', p.product_code,
    'store_price', p.price,
    'torob_url', pm.torob_url,
    'basalam_url', pm.basalam_url,
    'last_torob_price', pm.last_torob_price,
    'last_basalam_price', pm.last_basalam_price,
    'enabled', pm.enabled,
    'last_checked_at', pm.last_checked_at,
    'last_error', pm.last_error
  ) order by pm.updated_at desc), '[]'::jsonb)
  into result
  from public.price_monitors pm
  join public.products p on p.id = pm.product_id;

  return result;
end;
$$;

create or replace function public.admin_upsert_price_monitor(
  p_product_id uuid,
  p_torob_url text default null,
  p_basalam_url text default null,
  p_enabled boolean default true
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  torob_clean text := nullif(btrim(p_torob_url), '');
  basalam_clean text := nullif(btrim(p_basalam_url), '');
  torob_id uuid;
  monitor_id uuid;
  old_row public.price_monitors%rowtype;
begin
  if lower(coalesce(auth.jwt() ->> 'email', '')) <> 'mohammadtaha2009haj@gmail.com' then
    raise exception 'not authorized';
  end if;

  if p_product_id is null or not exists (select 1 from public.products where id = p_product_id) then
    raise exception 'product not found';
  end if;
  if torob_clean is null and basalam_clean is null then
    raise exception 'at least one reference URL is required';
  end if;
  if torob_clean is not null then
    if torob_clean !~* '^https://torob\.com/p/[0-9a-f-]{36}(/|$)' then
      raise exception 'invalid Torob URL';
    end if;
    torob_id := substring(torob_clean from '^https://torob\.com/p/([0-9a-fA-F-]{36})')::uuid;
  end if;
  if basalam_clean is not null and basalam_clean !~* '^https://basalam\.com/[^[:space:]]+/product/[0-9]+([/?#]|$)' then
    raise exception 'invalid Basalam URL';
  end if;

  select * into old_row from public.price_monitors where product_id = p_product_id for update;
  if found then
    update public.price_monitors
       set torob_product_id = torob_id,
           torob_url = torob_clean,
           last_torob_price = case when old_row.torob_url is distinct from torob_clean then null else old_row.last_torob_price end,
           basalam_url = basalam_clean,
           last_basalam_price = case when old_row.basalam_url is distinct from basalam_clean then null else old_row.last_basalam_price end,
           enabled = coalesce(p_enabled, true),
           last_error = null,
           updated_at = now()
     where id = old_row.id returning id into monitor_id;
  else
    insert into public.price_monitors
      (product_id, torob_product_id, torob_url, basalam_url, enabled)
    values
      (p_product_id, torob_id, torob_clean, basalam_clean, coalesce(p_enabled, true))
    returning id into monitor_id;
  end if;

  return jsonb_build_object('id', monitor_id, 'product_id', p_product_id, 'enabled', coalesce(p_enabled, true));
end;
$$;

revoke all on function public.admin_list_price_monitors() from public, anon;
revoke all on function public.admin_upsert_price_monitor(uuid, text, text, boolean) from public, anon;
grant execute on function public.admin_list_price_monitors() to authenticated;
grant execute on function public.admin_upsert_price_monitor(uuid, text, text, boolean) to authenticated;
