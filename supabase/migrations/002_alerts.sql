-- Price alerts: double opt-in, one-click unsubscribe, and a query for recent price drops.
alter table subscribers add column if not exists confirm_token uuid not null default gen_random_uuid();
alter table subscribers add column if not exists unsub_token uuid not null default gen_random_uuid();
alter table subscribers add column if not exists last_alerted_at timestamptz;
create unique index if not exists subscribers_confirm_token on subscribers(confirm_token);
create unique index if not exists subscribers_unsub_token on subscribers(unsub_token);

create table if not exists alert_log (
  id bigint generated always as identity primary key,
  subscriber_id bigint references subscribers(id) on delete cascade,
  kind text not null check (kind in ('confirm','price-drop')),
  sent_at timestamptz not null default now(),
  detail jsonb
);
alter table alert_log enable row level security;

-- Prices that fell since a given time, compared with the record before.
create or replace function recent_price_drops(since timestamptz)
returns table (provider_id text, product_id text, strength_id text, old_price numeric, new_price numeric, recorded_at timestamptz)
language sql stable as $$
  select provider_id, product_id, strength_id, old_price, price, recorded_at from (
    select h.*, lag(price) over (partition by provider_id, product_id, strength_id order by recorded_at) as old_price
    from price_history h
  ) x
  where recorded_at >= since and old_price is not null and price < old_price
  order by product_id, (old_price - price) desc;
$$;
revoke all on function recent_price_drops(timestamptz) from anon, authenticated;
