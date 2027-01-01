-- Cách 2: Bảng cầu nối N:N fct_submission_file (giữ nguyên UNIQUE(path) trên fct_file)
-- Mỗi file vật lý chỉ lưu 1 dòng trong fct_file; mỗi lần nộp hồ sơ (fct_submission) liên kết tới các file được giữ lại + file mới.

create table if not exists public.fct_submission_file (
  submission_id uuid not null references public.fct_submission(submission_id),
  file_id bigint not null references public.fct_file(file_id),
  primary key (submission_id, file_id)
);
create index if not exists fct_submission_file_file_idx on public.fct_submission_file (file_id);

-- Chép dữ liệu liên kết hiện có sang bảng cầu nối
insert into public.fct_submission_file (submission_id, file_id)
select submission_id, file_id from public.fct_file
on conflict (submission_id, file_id) do nothing;

-- Chặn xóa trên bảng cầu nối
drop trigger if exists block_delete on public.fct_submission_file;
create trigger block_delete before delete or truncate on public.fct_submission_file
  for each statement execute function public.dossier_block_delete();

alter table public.fct_submission_file enable row level security;
revoke all on public.fct_submission_file from anon, authenticated, service_role;
grant select, insert on public.fct_submission_file to service_role;
grant select on public.fct_submission_file to authenticated;

drop policy if exists "Admin read" on public.fct_submission_file;
create policy "Admin read" on public.fct_submission_file for select to authenticated
  using ((select public.is_admin()));

-- Cập nhật view dossier_current: đếm số file hiệu lực của lần nộp mới nhất qua fct_submission_file
create or replace view public.dossier_current with (security_invoker = true) as
select s.dossier_id, s.full_name, s.birth_date, s.passport_no, s.phone, s.eff_date,
  last.submission_id, last.status, last.submitted_at,
  (select count(*) from public.fct_submission_file sf where sf.submission_id = last.submission_id) as file_count,
  (select count(*) from public.dim_student v where v.dossier_id = s.dossier_id) as version_count
from public.dim_student s
join lateral (
  select submission_id, status, submitted_at from public.fct_submission x
  where x.dossier_id = s.dossier_id order by x.submitted_at desc limit 1
) last on true
where s.exp_date = '9999-12-31 00:00:00+00';
revoke all on public.dossier_current from anon, authenticated, service_role;
grant select on public.dossier_current to authenticated, service_role;

-- Cập nhật dossier_submit: nhận thêm p_kept_file_ids (những file cũ được giữ lại ở lần sửa)
create or replace function public.dossier_submit(
  p_dossier_id uuid, p_submission_id uuid,
  p_full_name text, p_birth_date text, p_passport_no text, p_phone text,
  p_details jsonb, p_consent_version text, p_uploaded_at timestamptz, p_files jsonb,
  p_kept_file_ids bigint[] default '{}'
) returns void
language plpgsql set search_path = '' as $$
declare
  v_now timestamptz;
  v_sk bigint;
begin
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

  -- 1. Liên kết các file cũ được giữ lại (chỉ nhận file thuộc đúng dossier_id này để bảo mật)
  if coalesce(array_length(p_kept_file_ids, 1), 0) > 0 then
    insert into public.fct_submission_file (submission_id, file_id)
    select p_submission_id, f.file_id
    from public.fct_file f
    where f.dossier_id = p_dossier_id
      and f.file_id = any(p_kept_file_ids)
    on conflict (submission_id, file_id) do nothing;
  end if;

  -- 2. Lưu các file mới tải lên và liên kết vào fct_submission_file
  with inserted_files as (
    insert into public.fct_file (submission_id, student_sk, dossier_id, doc_type, capture_type, is_notarized,
      path, original_name, size_bytes, uploaded_at)
    select p_submission_id, v_sk, p_dossier_id, f.doc_type, f.capture_type, f.is_notarized,
      f.path, f.original_name, f.size_bytes, p_uploaded_at
    from jsonb_to_recordset(p_files) as f(doc_type text, capture_type text, is_notarized boolean,
      path text, original_name text, size_bytes integer)
    returning file_id
  )
  insert into public.fct_submission_file (submission_id, file_id)
  select p_submission_id, file_id from inserted_files
  on conflict (submission_id, file_id) do nothing;
end $$;

revoke execute on function public.dossier_submit(uuid, uuid, text, text, text, text, jsonb, text, timestamptz, jsonb, bigint[])
  from public, anon, authenticated;
grant execute on function public.dossier_submit(uuid, uuid, text, text, text, text, jsonb, text, timestamptz, jsonb, bigint[])
  to service_role;

notify pgrst, 'reload schema';
