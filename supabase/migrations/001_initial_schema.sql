-- Etapa 3: esquema inicial previsto. Ejecutar solo al configurar el proyecto Supabase.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  due_date date not null default current_date,
  due_time time,
  category text not null default 'Personal',
  completed boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null default '',
  created_at timestamptz not null default now()
);
create table if not exists public.diary_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  entry_date date not null default current_date,
  title text not null,
  body text not null,
  mood text,
  created_at timestamptz not null default now()
);
create table if not exists public.habit_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  habit_key text not null,
  log_date date not null default current_date,
  amount numeric not null default 0,
  unique(user_id, habit_key, log_date)
);
create table if not exists public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  category text,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.notes enable row level security;
alter table public.diary_entries enable row level security;
alter table public.habit_logs enable row level security;
alter table public.goals enable row level security;

create policy "profile owner only" on public.profiles for all using (auth.uid() = id) with check (auth.uid() = id);
create policy "tasks owner only" on public.tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "notes owner only" on public.notes for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "diary owner only" on public.diary_entries for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "habits owner only" on public.habit_logs for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "goals owner only" on public.goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
