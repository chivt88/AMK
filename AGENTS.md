# AMK Study Abroad Web Platform — Project Rules & Architecture

## 1. Tech Stack & Targets
- **Framework**: Next.js (App Router) + TypeScript (strict mode)
- **Styling & UI**: Tailwind CSS, responsive **mobile-first** design (mobile 375px+ & laptop/desktop 1024px–1440px+)
- **Backend & Database**: Supabase (Postgres, Auth, Storage, RLS)
- **Hosting & CI/CD**: Vercel
- **Language**: Vietnamese primary UI (clean typography, proper diacritics)

## 2. Standard Directory Structure (Feature-Sliced / Modular)
Keep code modular, shallow, and easy to scale:
- `src/app/` — Next.js App Router pages, layouts, route handlers (`api/`), metadata
- `src/components/ui/` — Reusable primitive UI components (Button, Input, Card, Modal)
- `src/components/layout/` — Header, Footer, MobileNav, Responsive containers
- `src/features/<domain>/` — Domain modules (e.g., `programs/`, `countries/`, `consultation/`, `blog/`, `admin/`) containing their own `components/`, `actions.ts`, `queries.ts`, `types.ts`
- `src/lib/` — Shared utilities, Supabase clients (`client.ts`, `server.ts`), env validation
- `supabase/migrations/` — Versioned SQL migrations (never edit DB schema manually without a migration)

## 3. Core Engineering Standards
- **Responsive Design (Mobile + Laptop)**:
  - Mobile-first breakpoints (`sm:`, `md:`, `lg:`, `xl:`); no horizontal overflow on 375px viewports.
  - Touch-friendly tap targets (>= 44x44px) on mobile; clean multi-column grids and navigation on laptop.
  - Use `next/image` with explicit sizes/aspect ratios and responsive `sizes` attributes.
- **Performance & SEO**:
  - Prefer React Server Components (RSC) by default; add `'use client'` only at interactive leaf components.
  - Proper semantic HTML, OpenGraph metadata, `sitemap.xml`, and `robots.txt` for study-abroad SEO.
- **Supabase & Security**:
  - Enable Row Level Security (RLS) on **every** public table.
  - Never expose `SUPABASE_SERVICE_ROLE_KEY` to the browser or commit `.env*` files.
  - Validate all form/API inputs with Zod on the server.
- **Code Quality**:
  - Small, single-purpose functions and components; avoid duplicating logic.
  - No `any` types; handle loading, empty, and error states explicitly.
- **File & Folder Naming**:
  - **Mọi tên file và tên thư mục đều viết không dấu** (ASCII, ưu tiên `kebab-case` hoặc chuẩn Next.js như `page.tsx`, `layout.tsx`).
  - **Nội dung bên trong file** (UI copy, tài liệu Markdown, comments khi cần) viết tiếng Việt có dấu đầy đủ, sạch sẽ.

## 4. Skill Routing Guide (Auto-apply by task)
When working on this repo, apply the corresponding skills from `.agents/skills/` (Antigravity) or `.claude/` (Claude Code):
- **Architecture & Planning**: `grilling` / `grill-me`, `to-spec`, `domain-modeling`, `codebase-design`
- **UI & Frontend**: `anthropics-skills` (frontend-design), `web-design-guidelines`, `composition-patterns`, `react-best-practices`, `react-view-transitions`
- **Database & Auth**: `supabase`, `supabase-postgres-best-practices`
- **Implementation & Quality**: `karpathy-skills`, `tdd`, `code-review`, `diagnosing-bugs`
- **Deployment & Testing**: `deploy-to-vercel`, `vercel-optimize`, `agent-browser`
