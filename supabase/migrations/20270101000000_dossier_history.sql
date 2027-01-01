-- "Gửi hồ sơ cho AMK": lưu lịch sử theo star schema, KHÔNG xóa bản ghi hay file.
--   dim_student    : thông tin học viên, SCD loại 2 (eff_date / exp_date)
--   fct_submission : mỗi lần gửi
--   fct_file       : mỗi file tải lên
--   fct_lookup     : mỗi lần tra cứu "đã từng gửi chưa" và mỗi lần trả lời câu xác minh
-- Chạy một lần trong SQL Editor, sau 20261231000000_dossier_submissions.sql.
-- Chạy lại cũng được (an toàn). Bảng cũ dossier_submissions, dossier_files được giữ nguyên.

create table if not exists public.dim_student (
  student_sk bigint generated always as identity primary key, -- số sequence
  dossier_id uuid not null,                                   -- không đổi qua các phiên bản
  full_name text not null,
  birth_date text not null default '',
  passport_no text not null,
  phone text not null,
  -- +84912... và 0912... là một số (tương tự +82 của Hàn Quốc)
  phone_norm text generated always as (regexp_replace(phone, '^\+8[24]', '0')) stored,
  details jsonb not null default '{}',
  student_key text generated always as (
    full_name || '|' || birth_date || '|' || passport_no || '|' || phone || '|' || student_sk::text
  ) stored unique,
  eff_date timestamptz not null default now(),
  exp_date timestamptz not null default '9999-12-31 00:00:00+00'
);
create unique index if not exists dim_student_current_idx on public.dim_student (dossier_id)
  where exp_date = '9999-12-31 00:00:00+00';
create index if not exists dim_student_dossier_idx on public.dim_student (dossier_id, student_sk);
create index if not exists dim_student_name_idx on public.dim_student (full_name);
create index if not exists dim_student_birth_idx on public.dim_student (birth_date);
create index if not exists dim_student_passport_idx on public.dim_student (passport_no);
create index if not exists dim_student_phone_idx on public.dim_student (phone_norm, eff_date desc);

create table if not exists public.fct_submission (
  submission_id uuid primary key default gen_random_uuid(),
  student_sk bigint not null references public.dim_student,
  dossier_id uuid not null,
  submitted_at timestamptz not null default now(),
  -- uploading: đang tải file, new: đã gửi xong, done: nhân viên đã xử lý, failed: gửi lỗi
  status text not null default 'uploading' check (status in ('uploading', 'new', 'done', 'failed')),
  consented_at timestamptz not null,
  consent_version text not null default '',
  is_edit boolean not null default false
);
create index if not exists fct_submission_dossier_idx on public.fct_submission (dossier_id, submitted_at desc);

create table if not exists public.fct_file (
  file_id bigint generated always as identity primary key,
  submission_id uuid not null references public.fct_submission,
  student_sk bigint not null references public.dim_student,
  dossier_id uuid not null,
  doc_type text not null,
  capture_type text not null check (capture_type in ('photo', 'scan', 'digital')),
  is_notarized boolean not null default false,
  path text not null unique,
  original_name text not null,
  size_bytes integer not null check (size_bytes > 0),
  uploaded_at timestamptz not null default now()
);
create index if not exists fct_file_dossier_idx on public.fct_file (dossier_id, uploaded_at);
create index if not exists fct_file_submission_idx on public.fct_file (submission_id);

create table if not exists public.fct_lookup (
  lookup_id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('lookup', 'answer')),
  ip_hash text not null,
  dossier_id uuid,
  success boolean not null default false -- lookup: có hồ sơ trùng; answer: trả lời đúng
);
create index if not exists fct_lookup_ip_idx on public.fct_lookup (ip_hash, created_at);
create index if not exists fct_lookup_dossier_idx on public.fct_lookup (dossier_id, created_at);

-- Chặn xóa (kể cả bảng cũ). Muốn xóa theo yêu cầu của khách, xem docs/database.md.
create or replace function public.dossier_block_delete() returns trigger
language plpgsql set search_path = '' as $$
begin
  raise exception 'Bảng %: không được xóa dữ liệu hồ sơ', tg_table_name;
end $$;

do $$
declare t text;
begin
  foreach t in array array['dim_student', 'fct_submission', 'fct_file', 'fct_lookup', 'dossier_submissions', 'dossier_files']
  loop
    execute format('drop trigger if exists block_delete on public.%I', t);
    execute format('create trigger block_delete before delete or truncate on public.%I
      for each statement execute function public.dossier_block_delete()', t);
  end loop;
end $$;

alter table public.dim_student enable row level security;
alter table public.fct_submission enable row level security;
alter table public.fct_file enable row level security;
alter table public.fct_lookup enable row level security;

revoke all on public.dim_student, public.fct_submission, public.fct_file, public.fct_lookup
  from anon, authenticated, service_role;
grant select, insert, update on public.dim_student, public.fct_submission, public.fct_file, public.fct_lookup
  to service_role;

-- Admin: chỉ xem, và đổi trạng thái lần gửi
grant select on public.dim_student, public.fct_submission, public.fct_file to authenticated;
grant update (status) on public.fct_submission to authenticated;

drop policy if exists "Admin read" on public.dim_student;
create policy "Admin read" on public.dim_student for select to authenticated using ((select public.is_admin()));
drop policy if exists "Admin read" on public.fct_submission;
create policy "Admin read" on public.fct_submission for select to authenticated using ((select public.is_admin()));
drop policy if exists "Admin set status" on public.fct_submission;
create policy "Admin set status" on public.fct_submission for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "Admin read" on public.fct_file;
create policy "Admin read" on public.fct_file for select to authenticated using ((select public.is_admin()));

-- Bảng cũ chỉ còn để đối chiếu
revoke insert, update, delete, truncate on public.dossier_submissions, public.dossier_files
  from authenticated, service_role;

-- Kho file: admin chỉ được xem/tải, không ghi đè hay xóa
drop policy if exists "Admin manage dossiers" on storage.objects;
drop policy if exists "Admin read dossiers" on storage.objects;
create policy "Admin read dossiers" on storage.objects for select to authenticated
  using (bucket_id = 'dossiers' and (select public.is_admin()));

-- Bản hiện hành của mỗi hồ sơ, cho trang quản trị
create or replace view public.dossier_current with (security_invoker = true) as
select s.dossier_id, s.full_name, s.birth_date, s.passport_no, s.phone, s.eff_date,
  last.submission_id, last.status, last.submitted_at,
  (select count(*) from public.fct_file f where f.dossier_id = s.dossier_id) as file_count,
  (select count(*) from public.dim_student v where v.dossier_id = s.dossier_id) as version_count
from public.dim_student s
join lateral (
  select submission_id, status, submitted_at from public.fct_submission x
  where x.dossier_id = s.dossier_id order by x.submitted_at desc limit 1
) last on true
where s.exp_date = '9999-12-31 00:00:00+00';
revoke all on public.dossier_current from anon, authenticated, service_role;
grant select on public.dossier_current to authenticated, service_role;

-- Đóng bản cũ, thêm bản mới, ghi lần gửi và file: tất cả hoặc không gì cả
create or replace function public.dossier_submit(
  p_dossier_id uuid, p_submission_id uuid,
  p_full_name text, p_birth_date text, p_passport_no text, p_phone text,
  p_details jsonb, p_consent_version text, p_uploaded_at timestamptz, p_files jsonb
) returns void
language plpgsql set search_path = '' as $$
declare
  v_now timestamptz;
  v_sk bigint;
begin
  -- Hai lần gửi cùng lúc cho một hồ sơ thì xếp hàng
  perform pg_advisory_xact_lock(hashtextextended(p_dossier_id::text, 0));
  v_now := clock_timestamp();

  update public.dim_student set exp_date = v_now
  where dossier_id = p_dossier_id and exp_date = '9999-12-31 00:00:00+00';

  insert into public.dim_student (dossier_id, full_name, birth_date, passport_no, phone, details, eff_date)
  values (p_dossier_id, p_full_name, p_birth_date, p_passport_no, p_phone, p_details, v_now)
  returning student_sk into v_sk;

  insert into public.fct_submission (submission_id, student_sk, dossier_id, submitted_at, consented_at, consent_version, is_edit)
  values (p_submission_id, v_sk, p_dossier_id, v_now, v_now, p_consent_version,
    exists (select 1 from public.fct_submission where dossier_id = p_dossier_id and status in ('new', 'done')));

  insert into public.fct_file (submission_id, student_sk, dossier_id, doc_type, capture_type, is_notarized,
    path, original_name, size_bytes, uploaded_at)
  select p_submission_id, v_sk, p_dossier_id, f.doc_type, f.capture_type, f.is_notarized,
    f.path, f.original_name, f.size_bytes, p_uploaded_at
  from jsonb_to_recordset(p_files) as f(doc_type text, capture_type text, is_notarized boolean,
    path text, original_name text, size_bytes integer);
end $$;

-- Một hồ sơ hiện hành trùng nhiều nhất (ít nhất 2/4), mới nhất
create or replace function public.dossier_find(
  p_full_name text, p_birth_date text, p_passport_no text, p_phone_norm text
) returns table (dossier_id uuid)
language sql stable set search_path = '' as $$
  select s.dossier_id
  from public.dim_student s
  cross join lateral (
    select (s.full_name = p_full_name)::int + (s.birth_date = p_birth_date)::int
      + (s.passport_no = p_passport_no)::int + (s.phone_norm = p_phone_norm)::int as score
  ) m
  where s.exp_date = '9999-12-31 00:00:00+00'
    and (s.full_name = p_full_name or s.birth_date = p_birth_date
      or s.passport_no = p_passport_no or s.phone_norm = p_phone_norm)
    and m.score >= 2
  order by m.score desc, s.eff_date desc
  limit 1
$$;

revoke execute on function public.dossier_submit(uuid, uuid, text, text, text, text, jsonb, text, timestamptz, jsonb)
  from public, anon, authenticated;
revoke execute on function public.dossier_find(text, text, text, text) from public, anon, authenticated;
grant execute on function public.dossier_submit(uuid, uuid, text, text, text, text, jsonb, text, timestamptz, jsonb)
  to service_role;
grant execute on function public.dossier_find(text, text, text, text) to service_role;

-- Chép dữ liệu đã gửi trước đây sang bảng mới (chỉ phần chưa chép)
insert into public.dim_student (dossier_id, full_name, birth_date, passport_no, phone, details, eff_date)
select o.id, o.full_name, coalesce(o.details ->> 'birth_date', ''), o.passport_no, o.phone,
  o.details - 'birth_date' - 'consent_version', o.created_at
from public.dossier_submissions o
where not exists (select 1 from public.dim_student s where s.dossier_id = o.id)
order by o.created_at;

insert into public.fct_submission (submission_id, student_sk, dossier_id, submitted_at, status, consented_at, consent_version)
select o.id, s.student_sk, o.id, o.created_at, o.status, o.consented_at, coalesce(o.details ->> 'consent_version', '')
from public.dossier_submissions o
join lateral (
  select student_sk from public.dim_student d where d.dossier_id = o.id order by d.student_sk limit 1
) s on true
on conflict (submission_id) do nothing;

insert into public.fct_file (submission_id, student_sk, dossier_id, doc_type, capture_type, is_notarized,
  path, original_name, size_bytes, uploaded_at)
select f.submission_id, x.student_sk, x.dossier_id, f.doc_type, f.capture_type, f.is_notarized,
  f.path, f.original_name, f.size_bytes, x.submitted_at
from public.dossier_files f
join public.fct_submission x on x.submission_id = f.submission_id
order by f.id
on conflict (path) do nothing;

notify pgrst, 'reload schema';
