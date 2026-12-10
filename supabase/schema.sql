-- AllDoses + DoseDue shared database (Supabase Postgres).
-- Public (anon) role can READ catalogue and prices only. Writes use the service role.

create table if not exists countries (
  code text primary key, name text not null, currency text not null, symbol text not null,
  live boolean not null default false, regulators text[] not null default '{}'
);

create table if not exists products (
  id text primary key, url_slug text unique not null, brand text not null, generic text not null,
  maker text not null, category text not null check (category in ('glp1','trt')),
  form text not null check (form in ('pen','tablet','plan')),
  pricing text not null check (pricing in ('per-strength','monthly-plan')),
  doses_per_pack int, pack_days int not null, dose_interval text not null,
  maintenance text, summary text not null, countries text[] not null default '{uk}'
);

create table if not exists strengths (
  product_id text references products(id) on delete cascade,
  id text not null, mg numeric, step int, label text,
  primary key (product_id, id)
);

create table if not exists providers (
  id text primary key, name text not null,
  type text not null check (type in ('online-pharmacy','online-clinic','high-street')),
  country text references countries(code), website text not null,
  gphc text, cqc text, his text, delivery text, affiliate_url text,
  tier text not null default 'listed' check (tier in ('listed','featured','sponsored')),
  notes text, active boolean not null default true
);

create table if not exists prices (
  provider_id text references providers(id) on delete cascade,
  product_id text not null, strength_id text not null,
  price numeric(10,2) not null, was_price numeric(10,2),
  source_url text not null, checked_at date not null,
  status text not null default 'in-stock' check (status in ('in-stock','out-of-stock')),
  note text,
  primary key (provider_id, product_id, strength_id),
  foreign key (product_id, strength_id) references strengths(product_id, id)
);

-- Every change to a price is kept, for charts and "price dropped" alerts.
create table if not exists price_history (
  id bigint generated always as identity primary key,
  provider_id text not null, product_id text not null, strength_id text not null,
  price numeric(10,2) not null, recorded_at timestamptz not null default now()
);
create or replace function log_price() returns trigger language plpgsql as $$
begin
  if tg_op = 'INSERT' or new.price is distinct from old.price then
    insert into price_history(provider_id, product_id, strength_id, price) values (new.provider_id, new.product_id, new.strength_id, new.price);
  end if;
  return new;
end $$;
drop trigger if exists prices_history on prices;
create trigger prices_history after insert or update on prices for each row execute function log_price();

create table if not exists offers (
  id bigint generated always as identity primary key,
  provider_id text references providers(id) on delete cascade,
  products text[] not null, code text, amount numeric(10,2), description text not null,
  first_order_only boolean not null default true, source_url text not null, checked_at date not null
);

create table if not exists subscribers (
  id bigint generated always as identity primary key,
  email text not null, product text not null default 'all',
  consent_at timestamptz not null, confirmed_at timestamptz, unsubscribed_at timestamptz,
  source text not null default 'alldoses', created_at timestamptz not null default now(),
  unique (email, product)
);

-- One JSON payload in the shape of lib/types.ts Dataset, read by the site and the app.
create or replace view dataset_v1 as
select jsonb_build_object(
  'countries', (select coalesce(jsonb_agg(jsonb_build_object('code',code,'name',name,'currency',currency,'symbol',symbol,'live',live,'regulators',regulators)),'[]') from countries),
  'products', (select coalesce(jsonb_agg(jsonb_build_object(
      'id',p.id,'urlSlug',p.url_slug,'brand',p.brand,'generic',p.generic,'maker',p.maker,'category',p.category,'form',p.form,
      'pricing',p.pricing,'dosesPerPack',p.doses_per_pack,'packDays',p.pack_days,'doseInterval',p.dose_interval,
      'maintenance',p.maintenance,'summary',p.summary,'countries',p.countries,
      'strengths',(select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id',s.id,'mg',s.mg,'step',s.step,'label',s.label)) order by coalesce(s.step,99), s.mg),'[]') from strengths s where s.product_id=p.id)
    ) order by p.id),'[]') from products p),
  'providers', (select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name,'type',type,'country',country,'website',website,'gphc',gphc,'cqc',cqc,'his',his,'delivery',delivery,'affiliateUrl',affiliate_url,'tier',tier,'notes',notes)),'[]') from providers where active),
  'prices', (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('provider',provider_id,'product',product_id,'strength',strength_id,'price',price,'wasPrice',was_price,'sourceUrl',source_url,'checkedAt',checked_at,'status',status,'note',note))),'[]') from prices),
  'offers', (select coalesce(jsonb_agg(jsonb_build_object('provider',provider_id,'products',products,'code',code,'amount',amount,'description',description,'firstOrderOnly',first_order_only,'sourceUrl',source_url,'checkedAt',checked_at)),'[]') from offers)
) as payload;

-- Row Level Security: public read for catalogue tables, nothing for subscribers.
alter table countries enable row level security;
alter table products enable row level security;
alter table strengths enable row level security;
alter table providers enable row level security;
alter table prices enable row level security;
alter table price_history enable row level security;
alter table offers enable row level security;
alter table subscribers enable row level security;
do $$ declare t text; begin
  foreach t in array array['countries','products','strengths','providers','prices','price_history','offers'] loop
    execute format('drop policy if exists "public read" on %I', t);
    execute format('create policy "public read" on %I for select to anon, authenticated using (true)', t);
  end loop;
end $$;
grant select on dataset_v1 to anon, authenticated;
