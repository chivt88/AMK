# Kiến trúc cơ sở dữ liệu AMK

- Schema: `supabase/migrations/20261227000000_init_amk_schema.sql`
- **Web đọc dữ liệu từ Supabase** qua `src/features/universities/queries.ts`, bằng khóa công khai (anon), chỉ đọc.
- Sửa dữ liệu trên Supabase (Table Editor) thì web tự cập nhật sau khoảng 5 phút, không cần deploy lại.
- Các file JSON trong `supabase/seed/` chỉ dùng để nạp lần đầu: `node supabase/seed/push-to-supabase.mjs`. **Chạy lại lệnh này sẽ ghi đè những gì đã sửa tay trên Supabase.**
- Migration đầu tiên đã được chạy bằng SQL Editor. Trước khi dùng `supabase db push` lần đầu, chạy `supabase migration repair --status applied 20261227000000`.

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
| `universities` | một trường | Có `invoice_days`, `interview_required` (mặc định cả trường), thông tin KTX |
| `programs` | một chương trình của trường | Điều kiện, học phí, `teaching_languages`, `interview_required` (ghi đè) |
| `majors` | một tên ngành | Danh mục dùng chung, không trùng tên |
| `program_majors` | một ngành trong một chương trình | `languages` và `min_ielts` riêng cho từng ngành |
| `intakes` | một kỳ của một hệ | Hạn nộp, `is_open` |
| `campuses`, `scholarships` | một cơ sở, một học bổng | |
| `tracks` | một hệ visa (D4-1, D-2, D4-6) | |
| `faqs`, `checklist_items` | một câu hỏi, một loại giấy tờ | |
| `university_partner_notes` | ghi chú đối tác | Nội bộ, khách không đọc được |

## Quy ước

- `universities.sort_order`: số nhỏ hiện trước. Trường mới mặc định là 1000, tức nằm cuối danh sách.
- `null` = chưa có thông tin, không phải "không".
- **Phỏng vấn:** `programs.interview_required` nếu có, không thì lấy `universities.interview_required`.
- **Ngôn ngữ:** `programs.teaching_languages` cho biết chương trình có dạy tiếng nào. `program_majors.languages` cho biết từng ngành: `{ko}`, `{en}`, `{ko,en}` hoặc `null` khi chưa xác nhận.
- `test_fields` liệt kê tên các cột đang dùng số tạm. Có số thật thì xóa tên cột khỏi danh sách.
- `import_catalog` nạp mọi file seed trong một transaction, chỉ `service_role` gọi được. Nó thay toàn bộ dữ liệu của những trường có trong file, nên sửa tay trên Supabase sẽ bị ghi đè.
