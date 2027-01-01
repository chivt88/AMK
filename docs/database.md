# Kiến trúc cơ sở dữ liệu AMK

- Schema: `supabase/migrations/20261227000000_init_amk_schema.sql`
- **Web đọc dữ liệu từ Supabase** qua `src/features/universities/queries.ts`, bằng khóa công khai (anon), chỉ đọc.
- **Sửa dữ liệu ở trang quản trị `/admin`**, web cập nhật ngay khi lưu. Sửa thẳng trên Supabase (Table Editor) thì web cập nhật sau khoảng 5 phút.
- Tạo tài khoản quản trị hoặc đặt lại mật khẩu: `node supabase/create-admin.mjs`. Tên `admin` được hiểu là `admin@amkorea.vn`.
- Quyền ghi: tài khoản có `app_metadata.role = 'admin'` (hàm `is_admin()`), kiểm tra bằng RLS ở mọi bảng và ở kho ảnh `site-images`. Người tự đăng ký tài khoản Supabase không có quyền này.
- Các file JSON trong `supabase/seed/` chỉ dùng để nạp lần đầu: `node supabase/seed/push-to-supabase.mjs --ghi-de`. **Lệnh này ghi đè mọi thứ đã sửa ở trang quản trị.**
- Các migration đều được chạy bằng SQL Editor. Trước khi dùng `supabase db push` lần đầu, chạy `supabase migration repair --status applied 20261227000000 20261228000000 20261228010000`.

## Quan hệ giữa các bảng

```mermaid
erDiagram
  universities ||--o{ campuses : "cơ sở"
  universities ||--o{ programs : "chương trình"
  universities ||--o{ intakes : "kỳ tuyển sinh"
  universities ||--o{ scholarships : "học bổng"
  universities ||--o| university_partner_notes : "nội bộ"
  programs ||--o{ program_majors : ""
  majors ||--o{ program_majors : ""
  tracks ||--o{ programs : "hệ visa"
  tracks ||--o{ intakes : ""
  tracks ||--o{ scholarships : ""
  tracks ||--o{ checklist_items : ""
```

| Bảng | Mỗi dòng là | Ghi chú |
|---|---|---|
| `universities` | một trường | Thông tin chung, KTX, khu vực |
| `programs` | một chương trình của trường | Điều kiện, học phí, `teaching_languages` |
| `majors` | một tên ngành | Danh mục dùng chung, không trùng tên |
| `program_majors` | một ngành trong một chương trình | `languages` và `min_ielts` riêng cho từng ngành |
| `intakes` | một kỳ của một hệ | Hạn nộp, `is_open` |
| `campuses`, `scholarships` | một cơ sở, một học bổng | |
| `tracks` | một hệ visa (D4-1, D-2, D4-6) | |
| `faqs`, `checklist_items` | một câu hỏi, một loại giấy tờ | |
| `site_images` | một ảnh trên web | `placement`: `home_hero` (đầu Trang chủ) hoặc `mou` (trang Đối tác, Phụ huynh) |
| `university_partner_notes` | ghi chú đối tác | Nội bộ, khách không đọc được |
| `dim_student` | một phiên bản thông tin học viên | SCD loại 2. Xem mục "Hồ sơ gửi qua web" |
| `fct_submission`, `fct_file` | một lần gửi, một file | File ở kho riêng tư `dossiers` |
| `fct_lookup` | một lần tra "đã gửi chưa" hoặc trả lời câu xác minh | Để giới hạn số lần thử. Chỉ máy chủ đọc được |

## Quy ước

- `universities.sort_order`: số nhỏ hiện trước. Trường mới mặc định là 1000, tức nằm cuối danh sách.
- `null` = chưa có thông tin, không phải "không".
- **Ngôn ngữ:** `programs.teaching_languages` cho biết chương trình có dạy tiếng nào. `program_majors.languages` cho biết từng ngành: `{ko}`, `{en}`, `{ko,en}` hoặc `null` khi chưa xác nhận.
- `test_fields` liệt kê tên các cột đang dùng số tạm. Có số thật thì xóa tên cột khỏi danh sách.
- `import_catalog` nạp mọi file seed trong một transaction, chỉ `service_role` và admin gọi được. Trang quản trị cũng dùng hàm này để lưu từng trường. Nó thay toàn bộ dữ liệu của những trường có trong file, nên sửa tay trên Supabase sẽ bị ghi đè.

## Hồ sơ gửi qua web (`/gui-ho-so`)

Migration `20261231000000_dossier_submissions.sql`, rồi lần lượt `20270101000000_dossier_history.sql`, `20270101010000_optimize_dossier_dim_and_find.sql`, `20270101020000_dossier_submission_files.sql`, `20270101030000_fix_dossier_submit_and_backfill.sql`. Cần `SUPABASE_SERVICE_ROLE_KEY` trên máy chủ. Chỉ máy chủ web ghi; admin đọc và đổi trạng thái ở `/admin/ho-so-gui`.

```mermaid
erDiagram
  dim_student ||--o{ fct_submission : "student_sk"
  dim_student ||--o{ fct_file : "student_sk"
  fct_submission ||--o{ fct_file : "submission_id"
  fct_submission ||--o{ fct_submission_file : "submission_id"
  fct_file ||--o{ fct_submission_file : "file_id"
```

- `dossier_id` là một hồ sơ, không đổi khi sửa tên hay số điện thoại. `student_sk` là số sequence của từng phiên bản.
- `student_sk` là Surrogate PK tăng toàn cục; `dossier_id` là mã hồ sơ xuyên suốt các phiên bản (`eff_date`, `exp_date`).
- `fct_submission_file` là bảng cầu nối N:N giữa `fct_submission` và `fct_file` (mỗi file vật lý chỉ lưu 1 dòng trong `fct_file`).
- Bản mới nhất có `exp_date = 9999-12-31`. Mỗi lần gửi tạo phiên bản mới và đóng bản cũ trong một giao dịch (hàm `dossier_submit`). View `dossier_current` gom bản mới nhất cho trang quản trị.
- `fct_file.uploaded_at` là ngày giờ tải lên; đường dẫn trên kho và tên file tải về đều kèm ngày giờ (giờ Việt Nam).
- `dossier_submissions`, `dossier_files` là bảng cũ, đã chép sang bảng mới, chỉ giữ để đối chiếu.

**Nhận ra hồ sơ cũ:** khi đủ họ tên, ngày sinh, số hộ chiếu, số điện thoại và trùng ít nhất 3/4 với một bản mới nhất, khách được hỏi một thông tin đã lưu. Trả lời đúng mới được sửa (mã có hạn 1 giờ). Giới hạn: 30 lần tra mỗi IP mỗi giờ, 5 lần trả lời sai mỗi hồ sơ mỗi giờ.

**Không xóa:** trigger chặn `DELETE` và `TRUNCATE` trên các bảng hồ sơ; web không xóa file. Khi khách yêu cầu xóa dữ liệu cá nhân, người quản trị làm tay trong SQL Editor: tắt trigger (`alter table public.fct_file disable trigger block_delete;`), xóa `fct_file` → `fct_submission` → `dim_student` theo `dossier_id` (và bản ở bảng cũ), bật lại trigger, rồi xóa file trong kho `dossiers` ở trang Storage.
