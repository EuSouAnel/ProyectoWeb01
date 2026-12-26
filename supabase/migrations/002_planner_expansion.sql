-- V8 schema expansion. Apply only when the Supabase project is created.
-- Existing local browser data is NOT uploaded by applying this migration.

create table if not exists public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  event_type text not null default 'Personal',
  event_date date not null,
  event_time time,
  description text,
  emoji text,
  repeats_yearly boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.habits (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  emoji text not null default '🌱',
  target numeric not null default 1 check (target > 0),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.university_schedule (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  academic_period text not null,
  subject_code text not null,
  subject_name text not null,
  teacher text,
  weekdays text[] not null default '{}',
  starts_at time not null,
  ends_at time not null,
  classroom text,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);

create table if not exists public.course_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  subject_code text not null,
  status text not null default 'pending'
    check (status in ('pending','preparing','current','approved','failed')),
  updated_at timestamptz not null default now(),
  unique(user_id, subject_code)
);

create table if not exists public.memory_photos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  storage_path text not null,
  caption text,
  taken_on date,
  created_at timestamptz not null default now()
);

alter table public.calendar_events enable row level security;
alter table public.habits enable row level security;
alter table public.university_schedule enable row level security;
alter table public.course_progress enable row level security;
alter table public.memory_photos enable row level security;

create policy "calendar events owner only" on public.calendar_events
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habits owner only" on public.habits
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "university schedule owner only" on public.university_schedule
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "course progress owner only" on public.course_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "memory photos owner only" on public.memory_photos
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
