Equipment Maintenance Tracker — Next.js 14 + Supabase + Tailwind

Internal tool for a City Health Office to track equipment, locations, PM schedules, maintenance logs, and repair requests. No Auth/Storage.

Includes Phase 1 utilities:
- Supabase init (client SDK via env)
- DB helpers (add, list, update, delete, name resolution)
- CSV export utility
- PM date calculation that excludes weekends and holiday dates from Supabase

## Quick Start

1) Configure Supabase (Client Web App)

Create `.env.local` at the project root and fill with your Supabase project config:

```
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

2) Install dependencies

```
npm install
```

3) Run the app (dev)

```
npm run dev
```

Open http://localhost:3000 in your browser.
5) Sanity checks (optional)

With the dev server running in another terminal, you can run these helpers:

```
# Health endpoint should report ok: true when tables are reachable
npm run check:health

# Seed minimal data (idempotent)
npm run seed:dev
```


4) Manage Holiday Exclusions

- Go to http://localhost:3000/holidays to add/view/delete holiday dates.
- Those dates are excluded by `calculateNextPMDate` when computing next PM schedules.

### Database setup (Supabase)

Create the `holidays` table and permissive RLS policy for development. Run this SQL in Supabase SQL editor:

```
-- Enable extension for UUID generation if needed
create extension if not exists pgcrypto;

create table if not exists public.holidays (
	id uuid primary key default gen_random_uuid(),
	date date not null,
	description text
);

-- Enable Row Level Security and add permissive policy for dev
alter table public.holidays enable row level security;
drop policy if exists "Allow all for dev" on public.holidays;
create policy "Allow all for dev" on public.holidays for all using (true) with check (true);
```

Create core tables for Phase 2:

```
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
```

Additional tables for Phase 3 features:

```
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
```

Field naming and mapping

- UI components and TypeScript types use camelCase fields (e.g., `serialNumber`, `lastPMDate`).
- Database columns are defined in snake_case (e.g., `serial_number`, `last_pm_date`).
- A centralized mapping layer in `src/lib/dbMap.ts` translates between UI camelCase and DB snake_case automatically:
	- All reads (`getAllDocuments`, `getDocumentById`, `queryDocuments`) map rows to camelCase.
	- All writes (`addDocument`, `updateDocument`) map objects to snake_case.
This avoids runtime shape mismatches like `[object Object]` when rendering raw Supabase rows.

Notes

- There is no authentication; configure RLS policies to secure production access appropriately.
- Builds succeed even if env values are missing; the client initializes only when used. Pages that call the DB will throw at runtime until env values are provided.
