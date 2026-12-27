-- Bỏ tốc độ ra Invoice và yêu cầu thi/phỏng vấn: web không còn dùng hai tiêu chí này.
-- Chỉ chạy SAU KHI bản web không đọc các cột này đã lên production.

alter table public.universities
  drop column if exists invoice_days,
  drop column if exists interview_required;
alter table public.programs drop column if exists interview_required;

-- Bỏ tên hai cột khỏi danh sách số liệu tạm
update public.universities
set test_fields = array_remove(array_remove(test_fields, 'invoice_days'), 'interview_required')
where test_fields && array['invoice_days', 'interview_required'];
update public.programs
set test_fields = array_remove(test_fields, 'interview_required')
where 'interview_required' = any (test_fields);

notify pgrst, 'reload schema';
