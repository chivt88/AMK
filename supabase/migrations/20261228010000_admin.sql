-- Trang quản trị: tài khoản có app_metadata.role = 'admin' được thêm, sửa, xóa dữ liệu.
-- app_metadata chỉ đặt được bằng khóa service_role (supabase/create-admin.mjs), nên người tự đăng ký không thành admin được.

create function public.is_admin() returns boolean
language sql stable set search_path = '' as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role' = 'admin', false)
$$;

-- Ảnh hiện trên web. File nằm trong kho 'site-images', bảng này lưu vị trí và chú thích.
create table public.site_images (
  id bigint generated always as identity primary key,
  placement text not null check (placement in ('home_hero', 'mou')),
  path text not null unique,
  caption text not null default '',
  sort_order smallint not null default 0, -- số nhỏ hiện trước
  created_at timestamptz not null default now()
);
create index site_images_placement_idx on public.site_images (placement, sort_order);
alter table public.site_images enable row level security;
create policy "Public read" on public.site_images for select to anon, authenticated using (true);
grant select on public.site_images to anon, authenticated;
grant all on public.site_images to service_role;

do $$
declare t text;
begin
  foreach t in array array['tracks', 'universities', 'campuses', 'programs', 'majors', 'program_majors',
    'intakes', 'scholarships', 'university_partner_notes', 'faqs', 'checklist_items', 'site_images']
  loop
    execute format('create policy "Admin write" on public.%I for all to authenticated
      using ((select public.is_admin())) with check ((select public.is_admin()))', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Hàm chạy bằng quyền người gọi nên vẫn bị RLS chặn nếu không phải admin
grant execute on function public.import_catalog(jsonb) to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-images', 'site-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "Admin manage site images" on storage.objects for all to authenticated
  using (bucket_id = 'site-images' and (select public.is_admin()))
  with check (bucket_id = 'site-images' and (select public.is_admin()));

notify pgrst, 'reload schema';
