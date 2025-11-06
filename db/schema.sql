-- Supabase schema for Equipment Maintenance Tracker (dev)
-- Run this in the Supabase SQL editor for your project.

-- Enable UUID generation (if not already enabled)
create extension if not exists pgcrypto;

-- Holidays
create table if not exists public.holidays (
  id uuid primary key default gen_random_uuid(),
  date date not null,
  description text
);

alter table public.holidays enable row level security;
drop policy if exists "Allow all for dev" on public.holidays;
create policy "Allow all for dev" on public.holidays for all using (true) with check (true);

-- Locations
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text,
  address text,
  has_genset boolean default false
);

alter table public.locations enable row level security;
drop policy if exists "Allow all for dev" on public.locations;
create policy "Allow all for dev" on public.locations for all using (true) with check (true);

-- Equipment
create table if not exists public.equipment (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  serial_number text,
  brand_model text,
  status text not null default 'Operational',
  location_id uuid references public.locations(id) on delete set null,
  date_acquired date,
  asset_type text,
  pm_frequency integer,
  last_pm_date date
);

alter table public.equipment enable row level security;
drop policy if exists "Allow all for dev" on public.equipment;
create policy "Allow all for dev" on public.equipment for all using (true) with check (true);

-- Maintenance Logs
create table if not exists public.maintenance_logs (
  id uuid primary key default gen_random_uuid(),
  equipment_id uuid not null references public.equipment(id) on delete cascade,
  service_date date not null,
  maintenance_type text not null,
  action_taken text,
  serviced_by text,
  run_hours integer
);

alter table public.maintenance_logs enable row level security;
drop policy if exists "Allow all for dev" on public.maintenance_logs;
create policy "Allow all for dev" on public.maintenance_logs for all using (true) with check (true);

-- Repair Requests
create table if not exists public.repair_requests (
  id uuid primary key default gen_random_uuid(),
  location_id uuid not null references public.locations(id) on delete cascade,
  reported_by text not null,
  contact_number text,
  description text not null,
  priority text not null default 'Medium',
  equipment_id uuid references public.equipment(id) on delete set null,
  status text not null default 'New',
  created_at timestamptz not null default now()
);

alter table public.repair_requests enable row level security;
drop policy if exists "Allow all for dev" on public.repair_requests;
create policy "Allow all for dev" on public.repair_requests for all using (true) with check (true);

-- Optional: minimal seed for quick testing
-- insert into public.locations (name, type, address, has_genset) values ('Main Clinic', 'Clinic', '123 Health St', true);
-- insert into public.equipment (name, status, location_id, asset_type) select 'Generator A', 'Operational', id, 'Genset' from public.locations limit 1;
