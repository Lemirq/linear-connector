-- Simplified Linear AI Assistant Schema
-- This application stores Linear tokens in Supabase Auth user metadata
-- No additional tables are required for basic functionality

-- If you want to add analytics or logging in the future, you can add tables here

-- Example: Chat history table (optional)
-- create table if not exists public.chat_messages (
--   id uuid primary key default gen_random_uuid(),
--   user_id uuid not null references auth.users(id) on delete cascade,
--   role text not null check (role in ('user', 'assistant')),
--   content text not null,
--   created_at timestamp with time zone default now()
-- );

-- Example: Enable RLS
-- alter table public.chat_messages enable row level security;

-- create policy "Users can manage their own messages" on public.chat_messages
--   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
