-- Runway job board — Supabase / Postgres schema
-- Run this in the Supabase SQL editor (Project > SQL Editor > New query)

create extension if not exists "pgcrypto";

create table if not exists jobs (
  id           uuid primary key default gen_random_uuid(),
  role         text not null,
  company      text not null,
  location     text not null,
  work_mode    text not null check (work_mode in ('Remote', 'Hybrid', 'Onsite')),
  job_type     text not null check (job_type in ('Full-time', 'Part-time', 'Contract', 'Internship')),
  salary_min   integer,
  salary_max   integer,
  currency     text not null default 'INR',
  tags         text[] not null default '{}',
  description  text not null,
  requirements text[] not null default '{}',
  company_site text,
  posted_at    date not null default current_date,
  closes_at    date,
  status       text not null default 'open' check (status in ('open', 'closed')),
  created_at   timestamptz not null default now()
);

create table if not exists applicants (
  id          uuid primary key default gen_random_uuid(),
  job_id      uuid not null references jobs(id) on delete cascade,
  name        text not null,
  email       text not null,
  resume_url  text,
  cover_note  text,
  applied_at  timestamptz not null default now()
);

alter table jobs enable row level security;
alter table applicants enable row level security;

-- Public can read open jobs
create policy "Public can read jobs"
  on jobs for select
  using (true);

-- Public can post new jobs (demo-friendly; tighten with auth for production)
create policy "Public can insert jobs"
  on jobs for insert
  with check (true);

-- Public can submit applications, but never read other people's applications
create policy "Public can insert applicants"
  on applicants for insert
  with check (true);

create index if not exists idx_jobs_posted_at on jobs (posted_at desc);
create index if not exists idx_applicants_job_id on applicants (job_id);
