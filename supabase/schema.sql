-- ============================================================
-- Combat Pro Clean — Booking System Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → Run
-- ============================================================

-- ── Bookings table ─────────────────────────────────────────
create table if not exists bookings (
  id          uuid primary key default gen_random_uuid(),
  created_at  timestamptz default now() not null,
  name        text not null,
  email       text not null,
  phone       text not null,
  service     text not null,
  vehicle     text not null,
  date        date not null,
  city        text not null,
  address     text not null,
  notes       text,
  status      text not null default 'pending'
                check (status in ('pending', 'confirmed', 'completed', 'cancelled'))
);

-- ── Blocked dates table ────────────────────────────────────
create table if not exists blocked_dates (
  id      uuid primary key default gen_random_uuid(),
  date    date not null,
  city    text,        -- null means blocked for ALL cities
  reason  text
);

-- ── Row Level Security ─────────────────────────────────────

alter table bookings      enable row level security;
alter table blocked_dates enable row level security;

-- bookings: anyone can INSERT (public booking form uses anon key)
create policy "Public can insert bookings"
  on bookings for insert
  to anon
  with check (true);

-- bookings: only authenticated users (admin) can read / update / delete
create policy "Admin can read bookings"
  on bookings for select
  to authenticated
  using (true);

create policy "Admin can update bookings"
  on bookings for update
  to authenticated
  using (true)
  with check (true);

create policy "Admin can delete bookings"
  on bookings for delete
  to authenticated
  using (true);

-- blocked_dates: anyone can SELECT (booking form checks availability)
create policy "Public can read blocked dates"
  on blocked_dates for select
  to anon
  using (true);

-- blocked_dates: only admin can write
create policy "Admin can manage blocked dates"
  on blocked_dates for all
  to authenticated
  using (true)
  with check (true);

-- ── Indexes ────────────────────────────────────────────────
create index if not exists bookings_date_idx    on bookings (date);
create index if not exists bookings_status_idx  on bookings (status);
create index if not exists blocked_date_idx     on blocked_dates (date);

-- ============================================================
-- After running this schema:
-- 1. Go to Supabase Dashboard → Authentication → Users
-- 2. Click "Add User" → enter the admin email + password
-- 3. That user can now log in to /admin/login
-- ============================================================
