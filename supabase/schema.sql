create table if not exists saved_ideas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  title text not null,
  payload jsonb not null,
  created_at timestamptz default now()
);

alter table saved_ideas enable row level security;

create policy "Users can view their own ideas"
on saved_ideas for select
using (auth.uid() = user_id);

create policy "Users can insert their own ideas"
on saved_ideas for insert
with check (auth.uid() = user_id);

create policy "Users can delete their own ideas"
on saved_ideas for delete
using (auth.uid() = user_id);
