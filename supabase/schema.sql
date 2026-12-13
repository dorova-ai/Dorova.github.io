create table if not exists generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  prompt text not null,
  result text,
  created_at timestamp with time zone default now()
);

alter table generations enable row level security;

create policy "Users can view their own generations"
on generations for select
using (auth.uid() = user_id);

create policy "Users can insert their own generations"
on generations for insert
with check (auth.uid() = user_id);
