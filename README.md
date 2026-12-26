# AMK Study Abroad Platform

Nền tảng tuyển sinh & tra cứu thông tin du học Hàn Quốc của **AMK**, tối ưu cho cả **Mobile (375px+)** và **Laptop/Desktop (1024px–1440px+)**, phục vụ 3 nhóm đối tượng:

1. **Sinh viên lẻ & Phụ huynh (B2C):** Tra cứu trường, gợi ý trường & nhóm *"Chỉ còn thiếu một chút"*, so sánh trường, tính chi phí năm đầu, checklist hồ sơ và đặt lịch tư vấn qua Zalo / KakaoTalk.
2. **Trường Đại học / Học viện Hàn Quốc (B2B):** Hồ sơ năng lực tuyển sinh, quy trình sàng lọc hồ sơ và kết nối hợp tác MOU.
3. **Trung tâm du học đối tác (B2B2C):** Danh sách trường AMK là đầu mối trực tiếp, lịch hạn nộp, tiêu chuẩn tiếp nhận hồ sơ và kênh gửi hồ sơ B2B.

---

## Tech Stack

- **Frontend / Fullstack:** Next.js (App Router, React Server Components) + TypeScript (strict)
- **Styling:** Tailwind CSS (Mobile-first)
- **Database & Auth:** Supabase (PostgreSQL, Row Level Security, Storage)
- **Deployment:** Vercel

---

## Cấu trúc thư mục

```text
├── docs/adr/                  # Architecture Decision Records
├── public/images/             # Tài nguyên ảnh tĩnh (amk-logo.png, amk-students.png)
├── supabase/
│   ├── migrations/            # SQL migrations có version
│   └── seed/                  # Dữ liệu khởi tạo (trường, hệ học, FAQ, tỷ giá)
├── src/
│   ├── app/
│   │   ├── (b2c)/             # Giao diện cho Sinh viên lẻ & Phụ huynh
│   │   ├── (partners)/        # Cổng B2B: /hop-tac-truong & /doi-tac-trung-tam
│   │   ├── (admin)/admin/     # CMS nội bộ quản lý dữ liệu & leads
│   │   └── api/               # Route Handlers
│   ├── components/
│   │   ├── ui/                # Primitive UI components
│   │   └── layout/            # Header, Footer, Mobile Sticky Bar
│   ├── db/
│   │   ├── supabase/          # client.ts, server.ts, middleware.ts
│   │   └── types.ts           # TypeScript types sinh từ Supabase schema
│   ├── features/              # Nghiệp vụ tách theo domain (Feature-Sliced)
│   │   ├── universities/
│   │   ├── matching/          # Thuật toán gợi ý trường & "Chỉ còn thiếu một chút"
│   │   ├── comparison/        # So sánh responsive (2 cột mobile / đa cột laptop)
│   │   ├── costs/             # Quy đổi KRW-VND, chi phí năm đầu, sổ tiết kiệm
│   │   ├── checklist/         # Checklist hồ sơ theo hệ & miền nộp
│   │   ├── shortlist/         # Sổ tay cá nhân & link chia sẻ Zalo/KakaoTalk
│   │   ├── consultation/      # Tiếp nhận & phân luồng leads 3 đối tượng
│   │   ├── partners/          # Nghiệp vụ B2B Trường & Trung tâm đối tác
│   │   └── admin/
│   └── lib/                   # Validate env (Zod), formatters, constants
└── tests/
    ├── unit/                  # Unit tests cho logic nghiệp vụ thuần
    └── e2e/                   # E2E tests trên Mobile (375px) & Laptop (1280px)
```

---

## Quy ước phát triển (Xem chi tiết tại `AGENTS.md`)

- **Tên file & thư mục:** Bắt buộc viết **không dấu** (`kebab-case`). Nội dung giao diện viết tiếng Việt có dấu chuẩn xác.
- **Bảo mật:** Bật RLS cho mọi bảng Supabase; không commit `.env*`, `PRIVATE_CHIVT/`, `.claude/`, `.agents/`.
- **Chất lượng code:** Tách biệt tầng dữ liệu (`db/`), nghiệp vụ (`features/`), và giao diện (`app/`); không dùng `any`.

---

## Thiết lập môi trường phát triển

1. Sao chép file mẫu biến môi trường:
   ```bash
   cp .env.example .env.local
   ```
2. Điền thông tin Supabase (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) vào `.env.local`.
3. Chạy ứng dụng ở chế độ phát triển (sau khi khởi tạo Next.js):
   ```bash
   npm install
   npm run dev
   ```
