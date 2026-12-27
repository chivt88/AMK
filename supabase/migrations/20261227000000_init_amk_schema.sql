-- AMK Study Abroad: schema khởi tạo. Giải thích từng bảng ở docs/database.md
-- Quy ước: null = chưa có thông tin; test_fields = tên các cột đang dùng số liệu tạm.
-- Ngôn ngữ giảng dạy: 'ko' = tiếng Hàn, 'en' = tiếng Anh.

create table public.tracks (
  track_code text primary key,
  name_vi text not null,
  target_audience text not null,
  duration_text text not null,
  part_time_rules jsonb,
  post_study_path text not null,
  risks_and_notes text not null
);

create table public.universities (
  slug text primary key,
  country_code text not null default 'KR',
  name_vi text not null,
  name_ko text not null,
  name_en text not null,
  region text not null,
  city text not null,
  visa_tier text,
  is_direct_partner boolean not null default false,
  website_url text,
  admissions_url text,
  summary_vi text,
  fit_for text[] not null default '{}',
  not_fit_for text[] not null default '{}',
  nearest_subway text,
  dormitory_available boolean,
  dormitory_mandatory_first_term boolean,
  avg_off_campus_rent_krw_per_month integer,
  avg_living_cost_krw_per_month integer,
  part_time_notes text,
  invoice_days smallint check (invoice_days > 0),
  interview_required boolean, -- mặc định cho cả trường, từng chương trình có thể ghi đè
  test_fields text[] not null default '{}',
  source_url text,
  verified_at date,
  updated_at timestamptz not null default now(),
  sort_order smallint not null default 1000 -- số nhỏ hiện trước trên web
);

create table public.campuses (
  university_slug text not null references public.universities on delete cascade,
  name text not null,
  address text,
  majors_note text,
  primary key (university_slug, name)
);

create table public.programs (
  university_slug text not null references public.universities on delete cascade,
  code text not null, -- duy nhất trong một trường, vd. 'd-2', 'd-2-2'
  track_code text not null references public.tracks,
  name_vi text not null,
  teaching_languages text[] not null
    check (teaching_languages <@ array['ko', 'en'] and cardinality(teaching_languages) > 0),
  interview_required boolean, -- null = theo universities.interview_required
  duration_months smallint,
  min_gpa numeric(3, 1) check (min_gpa between 0 and 10),
  max_gap_years smallint,
  min_topik smallint check (min_topik between 0 and 6),
  tuition_per_term_krw integer,
  tuition_per_year_krw integer,
  application_fee_krw integer,
  admission_fee_krw integer,
  dorm_fee_6m_krw integer,
  insurance_per_year_krw integer,
  estimated_first_year_vnd bigint,
  intake_term text,
  test_fields text[] not null default '{}',
  source_url text,
  verified_at date,
  primary key (university_slug, code)
);
create index programs_track_code_idx on public.programs (track_code);

-- Danh mục ngành dùng chung cho mọi trường
create table public.majors (
  id bigint generated always as identity primary key,
  name_vi text not null unique
);

-- Ngành nào mở ở chương trình nào, dạy bằng tiếng gì
create table public.program_majors (
  university_slug text not null,
  program_code text not null,
  major_id bigint not null references public.majors,
  languages text[] -- null = chưa xác nhận ngành này dạy bằng tiếng gì
    check (languages <@ array['ko', 'en'] and cardinality(languages) > 0),
  min_ielts numeric(2, 1) check (min_ielts between 0 and 9), -- cho lớp tiếng Anh
  primary key (university_slug, program_code, major_id),
  foreign key (university_slug, program_code)
    references public.programs (university_slug, code) on delete cascade
);
create index program_majors_major_id_idx on public.program_majors (major_id);

create table public.intakes (
  university_slug text not null references public.universities on delete cascade,
  track_code text not null references public.tracks,
  intake_term text not null check (intake_term ~ '^\d{4}-\d{2}$'),
  open_date date,
  deadline_date date,
  enrollment_date date,
  is_open boolean, -- true = đang nhận, false = đã đóng, null = chưa mở hoặc chưa rõ
  test_fields text[] not null default '{}',
  primary key (university_slug, track_code, intake_term)
);
create index intakes_track_code_idx on public.intakes (track_code);
create index intakes_term_deadline_idx on public.intakes (intake_term, deadline_date);

create table public.scholarships (
  id bigint generated always as identity primary key,
  university_slug text not null references public.universities on delete cascade,
  track_code text not null references public.tracks,
  title_vi text not null,
  required_topik smallint,
  discount_text text,
  conditions text,
  deadline_date date,
  source_url text
);
create index scholarships_university_slug_idx on public.scholarships (university_slug);
create index scholarships_track_code_idx on public.scholarships (track_code);

-- Nội bộ AMK: bật RLS nhưng KHÔNG có policy, nên khách không đọc được
create table public.university_partner_notes (
  university_slug text primary key references public.universities on delete cascade,
  accepts_agency_referrals boolean,
  preferred_contact_channel text,
  document_screening_level text
);

create table public.faqs (
  slug text primary key,
  stage text,
  question text not null,
  short_answer text not null,
  detail_answer text,
  source_url text,
  verified_at date,
  sort_order smallint not null default 0
);

create table public.checklist_items (
  track_code text not null references public.tracks,
  region_scope text not null default 'all',
  document_name text not null,
  issued_by text not null,
  requires_apostille_or_consular boolean not null default false,
  notes text,
  sort_order smallint not null default 0,
  primary key (track_code, region_scope, document_name)
);

-- RLS và quyền đọc công khai
do $$
declare t text;
begin
  foreach t in array array['tracks', 'universities', 'campuses', 'programs', 'majors',
    'program_majors', 'intakes', 'scholarships', 'faqs', 'checklist_items']
  loop
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Public read" on public.%I for select to anon, authenticated using (true)', t);
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;
alter table public.university_partner_notes enable row level security;
revoke all on public.university_partner_notes from anon, authenticated;
grant all on public.university_partner_notes to service_role;

-- Nạp toàn bộ file seed trong một transaction: lỗi giữa chừng thì không đổi gì.
-- Trường, FAQ... không còn trong file thì KHÔNG bị xóa; dữ liệu con của trường có trong file được thay mới.
create function public.import_catalog(payload jsonb) returns void
language plpgsql set search_path = '' as $$
declare unis jsonb := payload -> 'universities';
begin
  insert into public.tracks
  select r.* from jsonb_populate_recordset(null::public.tracks, payload -> 'tracks') r
  on conflict (track_code) do update set
    name_vi = excluded.name_vi, target_audience = excluded.target_audience,
    duration_text = excluded.duration_text, part_time_rules = excluded.part_time_rules,
    post_study_path = excluded.post_study_path, risks_and_notes = excluded.risks_and_notes;

  delete from public.universities where slug in (select u ->> 'slug' from jsonb_array_elements(unis) u);
  insert into public.universities
  select r.* from jsonb_array_elements(unis) u,
    jsonb_populate_record(null::public.universities, u || jsonb_build_object('updated_at', now())) r;

  insert into public.campuses
  select r.* from jsonb_array_elements(unis) u, jsonb_array_elements(u -> 'campuses') x,
    jsonb_populate_record(null::public.campuses, x || jsonb_build_object('university_slug', u ->> 'slug')) r;

  insert into public.programs
  select r.* from jsonb_array_elements(unis) u, jsonb_array_elements(u -> 'programs') x,
    jsonb_populate_record(null::public.programs, x || jsonb_build_object('university_slug', u ->> 'slug')) r;

  insert into public.majors (name_vi)
  select distinct m ->> 'name_vi'
  from jsonb_array_elements(unis) u, jsonb_array_elements(u -> 'programs') p, jsonb_array_elements(p -> 'majors') m
  on conflict (name_vi) do nothing;

  insert into public.program_majors (university_slug, program_code, major_id, languages, min_ielts)
  select u ->> 'slug', p ->> 'code', c.id, r.languages, r.min_ielts
  from jsonb_array_elements(unis) u, jsonb_array_elements(u -> 'programs') p, jsonb_array_elements(p -> 'majors') m
  cross join lateral jsonb_populate_record(null::public.program_majors, m) r
  join public.majors c on c.name_vi = m ->> 'name_vi';

  insert into public.intakes
  select r.* from jsonb_array_elements(unis) u, jsonb_array_elements(u -> 'intakes') x,
    jsonb_populate_record(null::public.intakes, x || jsonb_build_object('university_slug', u ->> 'slug')) r;

  insert into public.scholarships
    (university_slug, track_code, title_vi, required_topik, discount_text, conditions, deadline_date, source_url)
  select u ->> 'slug', r.track_code, r.title_vi, r.required_topik, r.discount_text, r.conditions, r.deadline_date, r.source_url
  from jsonb_array_elements(unis) u, jsonb_array_elements(u -> 'scholarships') x,
    jsonb_populate_record(null::public.scholarships, x) r;

  insert into public.university_partner_notes
  select r.* from jsonb_array_elements(unis) u,
    jsonb_populate_record(null::public.university_partner_notes,
      (u -> 'b2b_partner_notes') || jsonb_build_object('university_slug', u ->> 'slug')) r;

  insert into public.faqs
  select r.* from jsonb_populate_recordset(null::public.faqs, payload -> 'faqs') r
  on conflict (slug) do update set
    stage = excluded.stage, question = excluded.question, short_answer = excluded.short_answer,
    detail_answer = excluded.detail_answer, source_url = excluded.source_url, verified_at = excluded.verified_at,
    sort_order = excluded.sort_order;

  insert into public.checklist_items
  select r.* from jsonb_populate_recordset(null::public.checklist_items, payload -> 'checklist_items') r
  on conflict (track_code, region_scope, document_name) do update set
    issued_by = excluded.issued_by, requires_apostille_or_consular = excluded.requires_apostille_or_consular,
    notes = excluded.notes, sort_order = excluded.sort_order;
end $$;
revoke execute on function public.import_catalog(jsonb) from public, anon, authenticated;
grant execute on function public.import_catalog(jsonb) to service_role;
