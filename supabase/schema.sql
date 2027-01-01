-- =====================================================================
-- AATHIRAI '27 (ஆதிரை '27) — Supabase PostgreSQL Schema
-- Theme: Inspired by Tamil Heritage, Driven by Tomorrow
-- Run this script in your Supabase SQL Editor when enabling Supabase mode.
-- =====================================================================

create extension if not exists "pgcrypto";

-- 1. Events
create table if not exists public.events (
  id text primary key,
  slug text unique not null,
  title text not null,
  tamil_title text default '',
  category text not null check (category in ('technical', 'non-technical', 'workshop', 'special')),
  short_description text not null,
  description text not null,
  rules text[] not null default '{}',
  team_size text not null default '1–2 Members [TBD]',
  coordinator_name text not null default '[Coordinator Name TBD]',
  coordinator_phone text not null default '[Phone TBD]',
  timing text not null default '[Timing TBD]',
  venue text not null default '[Venue TBD]',
  prize_info text not null default '[Prize Details TBD]',
  poster_url text default '',
  is_team_event boolean not null default false,
  is_placeholder boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- 2. Registrations (PII — never expose via public anon key!)
create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  registration_code text unique not null,
  student_name text not null,
  college_name text not null,
  department text not null,
  year_of_study text not null,
  email text not null,
  mobile text not null,
  event_id text not null references public.events(id) on delete restrict,
  event_title text not null,
  participation_type text not null check (participation_type in ('individual', 'team')),
  team_name text default '',
  team_members text default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_registrations_event_id on public.registrations(event_id);
create index if not exists idx_registrations_email on public.registrations(lower(email));
create index if not exists idx_registrations_created_at on public.registrations(created_at desc);

-- 3. Schedule Items
create table if not exists public.schedule_items (
  id text primary key,
  time_label text not null,
  title text not null,
  description text not null default '',
  venue text not null default '[Venue TBD]',
  phase text not null default 'General',
  is_placeholder boolean not null default true,
  sort_order integer not null default 0
);

-- 4. Gallery Items
create table if not exists public.gallery_items (
  id text primary key,
  title text not null,
  caption text not null default '',
  category text not null default 'Heritage',
  image_url text not null,
  is_placeholder boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 5. Team Members (The Royal Council)
create table if not exists public.team_members (
  id text primary key,
  name text not null,
  designation text not null,
  role_group text not null,
  department text not null default '[Department TBD]',
  contact text default '',
  photo_url text default '',
  is_placeholder boolean not null default true,
  sort_order integer not null default 0
);

-- 6. Sponsors & Partners (Our Allies)
create table if not exists public.sponsors (
  id text primary key,
  name text not null,
  tier text not null check (tier in ('title', 'gold', 'silver', 'event-partner', 'media-partner')),
  logo_url text default '',
  website_url text default '',
  is_placeholder boolean not null default true,
  sort_order integer not null default 0
);

-- 7. Contact & Site Settings
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- 8. Administrators (RBAC — never expose via public anon key!)
create table if not exists public.admins (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  password_hash text not null,
  role text not null default 'ADMIN' check (role in ('ADMIN')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Row Level Security (RLS)
alter table public.events enable row level security;
alter table public.registrations enable row level security;
alter table public.schedule_items enable row level security;
alter table public.gallery_items enable row level security;
alter table public.team_members enable row level security;
alter table public.sponsors enable row level security;
alter table public.site_settings enable row level security;
alter table public.admins enable row level security;

-- Public read policies for non-sensitive symposium showcase content
create policy "Public read events" on public.events for select using (true);
create policy "Public read schedule" on public.schedule_items for select using (true);
create policy "Public read gallery" on public.gallery_items for select using (true);
create policy "Public read team" on public.team_members for select using (true);
create policy "Public read sponsors" on public.sponsors for select using (true);
create policy "Public read site settings" on public.site_settings for select using (true);

-- NOTE: No public insert/select policies on public.registrations.
-- All registrations and admin mutations go through Next.js server API routes
-- using SUPABASE_SERVICE_ROLE_KEY after server-side deadline & auth validation.
