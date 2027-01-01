-- Chạy một lần trong SQL Editor, sau 20270101020000_dossier_submission_files.sql. Chạy lại cũng an toàn.

-- Xóa bản hàm dossier_submit 10 tham số cũ (tránh hai hàm cùng tên với bản 11 tham số)
drop function if exists public.dossier_submit(uuid, uuid, text, text, text, text, jsonb, text, timestamptz, jsonb);

-- Trước khi có bảng cầu nối, file cộng dồn qua các lần sửa: mỗi lần gửi gồm file của nó và của các lần trước.
-- Chỉ áp dụng cho lần gửi trước mốc đổi bảng, để không nối lại file mà học viên đã gỡ về sau.
insert into public.fct_submission_file (submission_id, file_id)
select s.submission_id, f.file_id
from public.fct_submission s
join public.fct_file f on f.dossier_id = s.dossier_id
join public.fct_submission o on o.submission_id = f.submission_id and o.submitted_at <= s.submitted_at
where s.submitted_at < '2027-01-01 12:05:00+07'
on conflict (submission_id, file_id) do nothing;

notify pgrst, 'reload schema';
