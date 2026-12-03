create type public.app_role as enum ('admin', 'moderator', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read own roles" on public.user_roles
  for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.businesses (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  name text not null,
  slug text not null unique,
  summary text not null default '',
  about text not null default '',
  category text not null default '',
  kind text not null default '',
  location text not null default '',
  price_from numeric,
  phone text,
  email text,
  website text,
  opening_hours text,
  photo_url text,
  featured boolean not null default false,
  added_date date,
  created_at timestamptz not null default now()
);
create index businesses_created_at_idx on public.businesses (created_at desc);
create index businesses_category_idx on public.businesses (category);
create index businesses_featured_idx on public.businesses (featured) where featured;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  business_id uuid references public.businesses(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text not null default '',
  category text not null default '',
  price numeric not null check (price >= 0),
  compare_at_price numeric,
  image_url text,
  in_stock boolean not null default true,
  created_at timestamptz not null default now()
);
create index products_business_id_idx on public.products (business_id);
create index products_created_at_idx on public.products (created_at desc);
create index products_category_idx on public.products (category);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  business_id uuid references public.businesses(id) on delete set null,
  name text not null,
  slug text not null unique,
  tag_line text not null default '',
  description text not null default '',
  category text not null default '',
  price numeric not null default 0 check (price >= 0),
  price_is_from boolean not null default false,
  duration_minutes integer,
  location text not null default '',
  image_url text,
  created_at timestamptz not null default now()
);
create index services_business_id_idx on public.services (business_id);
create index services_created_at_idx on public.services (created_at desc);
create index services_category_idx on public.services (category);

grant select on public.businesses, public.products, public.services to anon, authenticated;
grant insert, update, delete on public.businesses, public.products, public.services to authenticated;
grant all on public.businesses, public.products, public.services to service_role;
alter table public.businesses enable row level security;
alter table public.products enable row level security;
alter table public.services enable row level security;

create policy "Anyone can read businesses" on public.businesses for select to anon, authenticated using (true);
create policy "Admins can insert businesses" on public.businesses for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update businesses" on public.businesses for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete businesses" on public.businesses for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone can read products" on public.products for select to anon, authenticated using (true);
create policy "Admins can insert products" on public.products for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update products" on public.products for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete products" on public.products for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create policy "Anyone can read services" on public.services for select to anon, authenticated using (true);
create policy "Admins can insert services" on public.services for insert to authenticated
  with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update services" on public.services for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete services" on public.services for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  message text not null,
  created_at timestamptz not null default now()
);
create table public.business_registrations (
  id uuid primary key default gen_random_uuid(),
  business_name text not null,
  contact_name text not null,
  email text not null,
  phone text,
  offering text not null,
  category text,
  about text,
  created_at timestamptz not null default now()
);
grant select, delete on public.contact_messages, public.business_registrations to authenticated;
grant all on public.contact_messages, public.business_registrations to service_role;
alter table public.contact_messages enable row level security;
alter table public.business_registrations enable row level security;
create policy "Admins can read contact messages" on public.contact_messages for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete contact messages" on public.contact_messages for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can read registrations" on public.business_registrations for select to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete registrations" on public.business_registrations for delete to authenticated
  using ((select public.has_role((select auth.uid()), 'admin')));

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  customer_name text not null,
  email text not null,
  phone text not null,
  note text,
  items jsonb not null,
  total numeric not null check (total >= 0),
  status text not null default 'new',
  created_at timestamptz not null default now()
);
create index orders_user_id_idx on public.orders (user_id, created_at desc);

create table public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid,
  service_id uuid references public.services(id) on delete set null,
  service_name text not null,
  customer_name text not null,
  email text not null,
  phone text not null,
  preferred_date date not null,
  preferred_time text not null,
  participants integer not null default 1 check (participants between 1 and 50),
  note text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);
create index booking_requests_user_id_idx on public.booking_requests (user_id, created_at desc);
create index booking_requests_service_id_idx on public.booking_requests (service_id);

grant select, update on public.orders, public.booking_requests to authenticated;
grant all on public.orders, public.booking_requests to service_role;
alter table public.orders enable row level security;
alter table public.booking_requests enable row level security;
create policy "Owners and admins can read orders" on public.orders for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update orders" on public.orders for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Owners and admins can read bookings" on public.booking_requests for select to authenticated
  using (user_id = (select auth.uid()) or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update bookings" on public.booking_requests for update to authenticated
  using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));

create policy "Admins can upload listing images" on storage.objects for insert to authenticated
  with check (bucket_id = 'listing-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can update listing images" on storage.objects for update to authenticated
  using (bucket_id = 'listing-images' and (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins can delete listing images" on storage.objects for delete to authenticated
  using (bucket_id = 'listing-images' and (select public.has_role((select auth.uid()), 'admin')));