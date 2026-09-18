-- AI MockHR interview history
-- Run this once in Supabase SQL Editor.

create table if not exists public.interviews (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references auth.users(id) on delete cascade,
    job_role text not null,
    interview_type text not null,
    experience text not null,
    score integer not null default 0 check (score between 0 and 100),
    communication integer not null default 0 check (communication between 0 and 100),
    answer_quality integer not null default 0 check (answer_quality between 0 and 100),
    technical_knowledge integer not null default 0 check (technical_knowledge between 0 and 100),
    confidence integer not null default 0 check (confidence between 0 and 100),
    questions_answered integer not null default 0 check (questions_answered >= 0),
    evaluated_answers jsonb not null default '[]'::jsonb,
    interview_config jsonb not null default '{}'::jsonb,
    created_at timestamptz not null default now()
);

create index if not exists interviews_user_id_created_at_idx
    on public.interviews (user_id, created_at desc);

-- Supabase's 2026 Data API defaults may require explicit grants for
-- tables created in the public schema. The app only needs authenticated
-- users to read, create, and delete their own interview history.
grant usage on schema public to authenticated;
grant select, insert, delete on table public.interviews to authenticated;

alter table public.interviews enable row level security;

drop policy if exists "Users can view their own interviews" on public.interviews;
create policy "Users can view their own interviews"
    on public.interviews
    for select
    to authenticated
    using (auth.uid() = user_id);

drop policy if exists "Users can create their own interviews" on public.interviews;
create policy "Users can create their own interviews"
    on public.interviews
    for insert
    to authenticated
    with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own interviews" on public.interviews;
create policy "Users can delete their own interviews"
    on public.interviews
    for delete
    to authenticated
    using (auth.uid() = user_id);
