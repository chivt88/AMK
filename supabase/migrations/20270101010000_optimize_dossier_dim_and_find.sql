-- Tối ưu dim_student theo chuẩn SCD Type 2 & viết lại dossier_find cho ngưỡng trùng 3/4.
-- Bỏ cột ghép student_key, dùng student_sk làm Surrogate PK và dossier_id làm Business Key.

alter table public.dim_student drop column if exists student_key;

-- Partial B-tree index cho các bản ghi hiện hành (exp_date = '9999-12-31 00:00:00+00')
-- giúp Postgres tra cứu nhanh với quy mô 100.000+ học viên mà không cần partition.
create index if not exists dim_student_curr_passport_idx
  on public.dim_student (passport_no)
  where exp_date = '9999-12-31 00:00:00+00';

create index if not exists dim_student_curr_phone_idx
  on public.dim_student (phone_norm)
  where exp_date = '9999-12-31 00:00:00+00';

create index if not exists dim_student_curr_name_birth_idx
  on public.dim_student (full_name, birth_date)
  where exp_date = '9999-12-31 00:00:00+00';

-- Vì cần ít nhất 3/4 trường trùng, mọi bản ghi thỏa mãn BẮT BUỘC phải trùng ít nhất 1 trong:
-- (1) passport_no, (2) phone_norm, hoặc (3) cả full_name + birth_date cùng lúc.
-- Dùng UNION để Postgres luôn đi qua Partial Index, tuyệt đối không quét toàn bảng.
create or replace function public.dossier_find(
  p_full_name text, p_birth_date text, p_passport_no text, p_phone_norm text
) returns table (dossier_id uuid)
language sql stable set search_path = '' as $$
  with candidates as (
    select s.dossier_id, s.full_name, s.birth_date, s.passport_no, s.phone_norm, s.eff_date
    from public.dim_student s
    where s.exp_date = '9999-12-31 00:00:00+00' and s.passport_no = p_passport_no
    union
    select s.dossier_id, s.full_name, s.birth_date, s.passport_no, s.phone_norm, s.eff_date
    from public.dim_student s
    where s.exp_date = '9999-12-31 00:00:00+00' and s.phone_norm = p_phone_norm
    union
    select s.dossier_id, s.full_name, s.birth_date, s.passport_no, s.phone_norm, s.eff_date
    from public.dim_student s
    where s.exp_date = '9999-12-31 00:00:00+00' and s.full_name = p_full_name and s.birth_date = p_birth_date
  )
  select c.dossier_id
  from candidates c
  cross join lateral (
    select (c.full_name = p_full_name)::int
      + (c.birth_date = p_birth_date)::int
      + (c.passport_no = p_passport_no)::int
      + (c.phone_norm = p_phone_norm)::int as score
  ) m
  where m.score >= 3
  order by m.score desc, c.eff_date desc
  limit 1
$$;

revoke execute on function public.dossier_find(text, text, text, text) from public, anon, authenticated;
grant execute on function public.dossier_find(text, text, text, text) to service_role;

notify pgrst, 'reload schema';
