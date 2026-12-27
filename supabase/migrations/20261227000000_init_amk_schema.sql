-- AMK Study Abroad — Initial Schema
-- Enable Row Level Security (RLS) on every public table.

create table if not exists public.universities (
  slug text primary key,
  country_code text not null default 'KR',
  name_vi text not null,
  name_ko text not null,
  name_en text not null,
  region text not null,
  city text not null,
  campuses jsonb not null default '[]'::jsonb,
  visa_tier text,
  is_direct_partner boolean not null default false,
  website_url text,
  admissions_url text,
  summary_vi text,
  fit_for jsonb not null default '[]'::jsonb,
  not_fit_for jsonb not null default '[]'::jsonb,
  campus_life jsonb not null default '{}'::jsonb,
  programs jsonb not null default '[]'::jsonb,
  intakes jsonb not null default '[]'::jsonb,
  scholarships jsonb not null default '[]'::jsonb,
  source_url text,
  verified_at text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tracks (
  track_code text primary key,
  name_vi text not null,
  target_audience text not null,
  duration_text text not null,
  post_study_path text not null,
  risks_and_notes text not null
);

create table if not exists public.faqs (
  slug text primary key,
  category text,
  question text not null,
  short_answer text not null,
  detail_answer text
);

create table if not exists public.checklist_items (
  id bigint generated always as identity primary key,
  document_name text not null unique,
  issued_by text not null,
  requires_apostille_or_consular boolean not null default false,
  notes text
);

-- Enable RLS
alter table public.universities enable row level security;
alter table public.tracks enable row level security;
alter table public.faqs enable row level security;
alter table public.checklist_items enable row level security;

-- Public read policies
create policy "Public read universities" on public.universities for select using (true);
create policy "Public read tracks" on public.tracks for select using (true);
create policy "Public read faqs" on public.faqs for select using (true);
create policy "Public read checklist_items" on public.checklist_items for select using (true);
