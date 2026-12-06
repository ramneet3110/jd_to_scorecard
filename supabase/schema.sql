-- Run this once in the Supabase SQL editor (or via the Supabase MCP connector) before first deploy.

create table if not exists roles (
  id text primary key,
  title text not null default 'Untitled role',
  department text default '',
  location text default '',
  hiring_manager text default '',
  jd_text text default '',
  jd_source text default 'text',
  jd_file_name text default '',
  status text not null default 'draft',
  approved_by text default '',
  approved_at timestamptz,
  criteria jsonb not null default '{"mustHave":[],"goodToHave":[],"minExperience":null,"relevantExperience":"","filters":{"geography":"","peopleManagement":false,"education":""}}'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists candidates (
  id text primary key,
  role_id text not null references roles(id) on delete cascade,
  file_name text default '',
  candidate_name text default '',
  score int,
  matched jsonb default '[]'::jsonb,
  missing jsonb default '[]'::jsonb,
  fit_bullets jsonb default '[]'::jsonb,
  gap_bullets jsonb default '[]'::jsonb,
  status text,
  status_by text,
  status_at timestamptz,
  comments jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  scored_at timestamptz
);

create index if not exists candidates_role_id_idx on candidates(role_id);

-- Resume file storage (for the "View resume" link on each candidate, and the Excel export's
-- Resume link column). The app only ever reads/writes this bucket from server-side API routes
-- using the service-role key, via short-lived signed URLs — so the bucket stays private.
alter table candidates add column if not exists file_path text;

insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;

-- Role categorization: Tech / Non-Tech group, with a user-extensible list of categories per group
-- (Backend, Frontend, Sales, Marketing, etc.), picked when a role is created.
create table if not exists role_categories (
  id text primary key,
  group_name text not null check (group_name in ('Tech','Non-Tech')),
  name text not null,
  created_at timestamptz not null default now(),
  unique (group_name, name)
);

insert into role_categories (id, group_name, name) values
  ('cat_tech_backend', 'Tech', 'Backend'),
  ('cat_tech_frontend', 'Tech', 'Frontend'),
  ('cat_tech_fullstack', 'Tech', 'Full Stack'),
  ('cat_tech_devops', 'Tech', 'DevOps'),
  ('cat_tech_automation', 'Tech', 'Automation'),
  ('cat_nontech_sales', 'Non-Tech', 'Sales'),
  ('cat_nontech_marketing', 'Non-Tech', 'Marketing'),
  ('cat_nontech_cs', 'Non-Tech', 'Customer Success'),
  ('cat_nontech_revops', 'Non-Tech', 'RevOps')
on conflict (group_name, name) do nothing;

alter table roles add column if not exists role_group text;
alter table roles add column if not exists category text;

-- This app talks to Supabase only from server-side API routes using the service-role key,
-- which bypasses Row Level Security. No RLS policies are required for it to work, but if you
-- later expose the anon key to the browser, enable RLS and add policies before doing so.
