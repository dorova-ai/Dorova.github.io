-- Run this SQL in Supabase Dashboard > SQL Editor.
create table if not exists public.saved_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  title text not null,
  payload jsonb not null,
  created_at timestamptz not null default now()
);

alter table public.saved_ideas enable row level security;

drop policy if exists "Users can read their own ideas" on public.saved_ideas;
create policy "Users can read their own ideas"
on public.saved_ideas for select
to authenticated
using (auth.uid() = user_id);

drop policy if exists "Users can insert their own ideas" on public.saved_ideas;
create policy "Users can insert their own ideas"
on public.saved_ideas for insert
to authenticated
with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own ideas" on public.saved_ideas;
create policy "Users can delete their own ideas"
on public.saved_ideas for delete
to authenticated
using (auth.uid() = user_id);
