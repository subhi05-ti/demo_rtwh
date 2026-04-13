-- ============================================================
-- Migration: 001_init.sql
-- Creates the projects table, RLS policies, and storage rules
-- for the RTRWH & AR Assessment Application.
-- Run once in your Supabase SQL editor or via the Supabase CLI.
-- ============================================================

-- ─── Extensions ───────────────────────────────────────────────────────────────
create extension if not exists "uuid-ossp";

-- ─── Projects table ──────────────────────────────────────────────────────────
create table if not exists projects (
  id                  uuid primary key default gen_random_uuid(),

  -- Step 1: Project details
  name                text        not null,
  owner_name          text        not null,
  contact_email       text,
  contact_phone       text,
  primary_uses        jsonb       not null default '[]',
  building_type       text        not null,
  number_of_floors    integer     not null,

  -- Step 2: Location
  address             text        not null,
  city                text        not null,
  state               text        not null,
  pincode             text        not null,
  latitude            numeric(10, 7),
  longitude           numeric(10, 7),

  -- Step 3: Rooftop
  roof_area           numeric(10, 2) not null,
  roof_type           text,
  roof_condition      text,
  rooftop_image_url   text,

  -- Step 4: Household
  number_of_people    integer,
  daily_water_usage   numeric(10, 2),
  water_cost_per_kl   numeric(10, 2),
  water_source        text,
  budget_range        text,
  priorities          jsonb default '[]',

  -- Metadata
  user_id             uuid references auth.users(id) on delete cascade,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);

-- ─── CHECK constraints (server-side validation) ───────────────────────────────
alter table projects
  add constraint chk_name_length
    check (char_length(name) between 3 and 100),

  add constraint chk_owner_name_length
    check (char_length(owner_name) between 2 and 80),

  add constraint chk_contact_email_format
    check (contact_email is null or contact_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),

  add constraint chk_contact_phone_format
    check (contact_phone is null or contact_phone ~ '^[6-9][0-9]{9}$'),

  add constraint chk_pincode_format
    check (pincode ~ '^\d{6}$'),

  add constraint chk_building_type
    check (building_type in ('residential','commercial','industrial','institutional','mixed')),

  add constraint chk_number_of_floors
    check (number_of_floors between 1 and 50),

  add constraint chk_roof_area_positive
    check (roof_area > 0 and roof_area <= 100000),

  add constraint chk_roof_type
    check (roof_type is null or roof_type in ('flat','sloped','metal','rcc','clay_tile','other')),

  add constraint chk_roof_condition
    check (roof_condition is null or roof_condition in ('excellent','good','fair','poor')),

  add constraint chk_number_of_people
    check (number_of_people is null or (number_of_people > 0 and number_of_people <= 500)),

  add constraint chk_daily_water_usage
    check (daily_water_usage is null or daily_water_usage > 0),

  add constraint chk_water_cost
    check (water_cost_per_kl is null or water_cost_per_kl > 0),

  add constraint chk_water_source
    check (water_source is null or water_source in ('municipal','borewell','tanker','mixed','other')),

  add constraint chk_budget_range
    check (budget_range is null or budget_range in ('under_25k','25k_75k','75k_150k','150k_300k','above_300k')),

  add constraint chk_latitude_range
    check (latitude is null or (latitude >= -90 and latitude <= 90)),

  add constraint chk_longitude_range
    check (longitude is null or (longitude >= -180 and longitude <= 180));

-- ─── Auto-update updated_at ───────────────────────────────────────────────────
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger projects_updated_at
  before update on projects
  for each row execute function update_updated_at_column();

-- ─── Row Level Security ───────────────────────────────────────────────────────
alter table projects enable row level security;

-- Authenticated users can only see their own projects
create policy "Users can view own projects"
  on projects for select
  using (auth.uid() = user_id);

-- Authenticated users can insert their own projects
create policy "Users can insert own projects"
  on projects for insert
  with check (auth.uid() = user_id);

-- Authenticated users can update their own projects
create policy "Users can update own projects"
  on projects for update
  using (auth.uid() = user_id);

-- Authenticated users can delete their own projects
create policy "Users can delete own projects"
  on projects for delete
  using (auth.uid() = user_id);

-- ─── Storage: rooftops bucket ─────────────────────────────────────────────────
-- Create the bucket (run in SQL editor; or create via Supabase dashboard)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'rooftops',
  'rooftops',
  true,
  10485760,                              -- 10 MB in bytes
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  file_size_limit    = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Storage RLS: users can upload to their own folder (rooftops/<user_id>/...)
create policy "Authenticated users can upload rooftop images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'rooftops'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Anyone can view rooftop images"
  on storage.objects for select
  using (bucket_id = 'rooftops');

create policy "Users can delete their own rooftop images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'rooftops'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ─── Useful indexes ───────────────────────────────────────────────────────────
create index if not exists idx_projects_user_id    on projects(user_id);
create index if not exists idx_projects_created_at on projects(created_at desc);
create index if not exists idx_projects_city       on projects(city);
create index if not exists idx_projects_state      on projects(state);
