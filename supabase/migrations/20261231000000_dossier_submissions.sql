-- "Gửi hồ sơ cho AMK": hộp thư đến TẠM cho hồ sơ học viên gửi qua web.
-- Nhân viên tải về, lưu vào hồ sơ chính (AppSheet/Drive) rồi xóa ở đây.
-- Khách KHÔNG có quyền đọc hay ghi trực tiếp: mọi lượt gửi đi qua máy chủ web (service_role).

create table public.dossier_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- uploading: đang tải file, new: đã gửi xong, done: nhân viên đã xử lý
  status text not null default 'uploading' check (status in ('uploading', 'new', 'done')),
  full_name text not null,
  phone text not null,
  passport_no text not null,
  details jsonb not null default '{}',
  consented_at timestamptz not null
);
create index dossier_submissions_created_idx on public.dossier_submissions (created_at desc);
create index dossier_submissions_phone_idx on public.dossier_submissions (phone, created_at desc);

create table public.dossier_files (
  id bigint generated always as identity primary key,
  submission_id uuid not null references public.dossier_submissions on delete cascade,
  doc_type text not null,
  capture_type text not null check (capture_type in ('photo', 'scan', 'digital')),
  is_notarized boolean not null default false,
  path text not null unique,
  original_name text not null,
  size_bytes integer not null check (size_bytes > 0)
);
create index dossier_files_submission_idx on public.dossier_files (submission_id);

alter table public.dossier_submissions enable row level security;
alter table public.dossier_files enable row level security;

revoke all on public.dossier_submissions, public.dossier_files from anon, authenticated;
grant all on public.dossier_submissions, public.dossier_files to service_role;

-- Admin: xem, đánh dấu đã xử lý, xóa
grant select, update, delete on public.dossier_submissions to authenticated;
grant select on public.dossier_files to authenticated;
create policy "Admin manage" on public.dossier_submissions for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
create policy "Admin read" on public.dossier_files for select to authenticated
  using ((select public.is_admin()));

-- Kho file riêng tư, tối đa 10 MB mỗi file
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('dossiers', 'dossiers', false, 10485760, array[
  'image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf',
  'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
])
on conflict (id) do nothing;

create policy "Admin manage dossiers" on storage.objects for all to authenticated
  using (bucket_id = 'dossiers' and (select public.is_admin()))
  with check (bucket_id = 'dossiers' and (select public.is_admin()));

notify pgrst, 'reload schema';
