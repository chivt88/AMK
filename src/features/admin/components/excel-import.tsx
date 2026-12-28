"use client";

import { useRef, useState } from "react";
import { CheckCircle2, FileDown, Loader2, Upload } from "lucide-react";
import { saveUniversity } from "../actions";
import type { ImportDraft } from "../excel/merge";
import { ErrorList } from "./fields";

type PreviewDraft = ImportDraft & { problems: string[] };
type DraftState = PreviewDraft & { selected: boolean; saved: boolean };

const VISIBLE_CHANGES = 8;

export function ExcelImport() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState("");
  const [busy, setBusy] = useState<"reading" | "saving" | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<DraftState[] | null>(null);

  const update = (slug: string, change: Partial<DraftState>) =>
    setDrafts((list) => list?.map((d) => (d.university.slug === slug ? { ...d, ...change } : d)) ?? null);

  const read = async (file: File) => {
    setBusy("reading");
    setFileName(file.name);
    setErrors([]);
    setDrafts(null);
    try {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/admin/excel", { method: "POST", body });
      const data = (await response.json()) as { error?: string; errors?: string[]; drafts?: PreviewDraft[] };
      if (!response.ok) {
        setErrors([data.error ?? "Không đọc được file."]);
      } else {
        setErrors(data.errors ?? []);
        setDrafts((data.drafts ?? []).map((d) => ({ ...d, selected: d.problems.length === 0, saved: false })));
      }
    } catch {
      setErrors(["Mất kết nối mạng, hãy thử tải file lên lại."]);
    } finally {
      setBusy(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const pending = drafts?.filter((d) => d.selected && !d.saved) ?? [];

  const saveAll = async () => {
    setBusy("saving");
    for (const d of pending) {
      const { slug, updated_at } = d.university;
      try {
        const result = await saveUniversity(d.university, updated_at);
        update(slug, result.ok ? { saved: true, problems: [] } : { problems: result.errors, selected: false });
      } catch {
        update(slug, { problems: ["Mất kết nối khi lưu trường này, hãy chọn và lưu lại."], selected: false });
      }
    }
    setBusy(null);
  };

  const savedCount = drafts?.filter((d) => d.saved).length ?? 0;

  return (
    <div className="space-y-5">
      <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="text-lg font-bold text-gray-900">Bước 1. Tải file mẫu</h2>
        <p className="mt-1 text-sm text-gray-600">
          Thêm trường mới thì lấy mẫu trống. Sửa nhiều trường cùng lúc thì lấy file có sẵn dữ liệu.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href="/api/admin/excel"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-800 hover:border-brand hover:text-brand"
          >
            <FileDown className="h-4 w-4" />
            Mẫu trống
          </a>
          <a
            href="/api/admin/excel?truong=tat-ca"
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-800 hover:border-brand hover:text-brand"
          >
            <FileDown className="h-4 w-4" />
            Mẫu có sẵn dữ liệu mọi trường
          </a>
        </div>
      </section>

      <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Bước 2. Tải file đã điền lên</h2>
          <p className="mt-1 text-sm text-gray-600">
            Ô để trống thì giữ nguyên thông tin cũ. Web chưa đổi gì cho đến khi bạn bấm Lưu ở bước 3.
          </p>
        </div>
        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file && !busy) void read(file);
          }}
          className="flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-6 text-center focus-within:border-brand hover:border-brand"
        >
          {busy === "reading" ? (
            <Loader2 className="h-6 w-6 animate-spin text-brand" />
          ) : (
            <Upload className="h-6 w-6 text-brand" />
          )}
          <span className="text-sm font-semibold text-gray-800">
            {busy === "reading" ? `Đang đọc ${fileName}…` : "Bấm để chọn file Excel, hoặc kéo thả vào đây"}
          </span>
          {fileName && busy !== "reading" && <span className="text-xs text-gray-500">File vừa đọc: {fileName}</span>}
          <input
            ref={inputRef}
            type="file"
            accept=".xlsx"
            disabled={busy !== null}
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void read(file);
            }}
            className="sr-only"
          />
        </label>
        <ErrorList title="Các dòng sau bị bỏ qua. Sửa trong Excel rồi tải file lên lại:" errors={errors} />
      </section>

      {drafts && (
        <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Bước 3. Xem lại rồi lưu</h2>
            {drafts.length === 0 && (
              <p className="mt-1 text-sm text-gray-600">File không có thông tin nào khác với dữ liệu trên web.</p>
            )}
          </div>
          {drafts.map((d) => {
            const { slug, name_vi, city, programs } = d.university;
            return (
              <article key={slug} className="rounded-xl border border-gray-200 p-4">
                <label className="flex min-h-11 items-center gap-3">
                  <input
                    type="checkbox"
                    checked={d.selected}
                    disabled={d.saved || busy !== null}
                    onChange={(e) => update(slug, { selected: e.target.checked })}
                    className="h-5 w-5 shrink-0 accent-brand"
                  />
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-gray-900">{name_vi}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                        d.isNew ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 text-gray-700"
                      }`}
                    >
                      {d.isNew ? "Trường mới" : "Cập nhật"}
                    </span>
                    {d.saved && (
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                        Đã lưu
                      </span>
                    )}
                  </span>
                </label>
                {d.isNew && (
                  <p className="mt-1 text-sm text-gray-600">
                    {city} · {programs.length} chương trình · {programs.reduce((n, p) => n + p.majors.length, 0)} ngành
                  </p>
                )}
                {d.changes.length > 0 && (
                  <ul className="mt-2 space-y-0.5 text-sm text-gray-600 [overflow-wrap:anywhere]">
                    {d.changes.slice(0, VISIBLE_CHANGES).map((c, i) => (
                      <li key={i}>• {c}</li>
                    ))}
                    {d.changes.length > VISIBLE_CHANGES && (
                      <li>
                        <details>
                          <summary className="cursor-pointer font-semibold text-brand">
                            Xem thêm {d.changes.length - VISIBLE_CHANGES} thay đổi
                          </summary>
                          <ul className="mt-1 space-y-0.5">
                            {d.changes.slice(VISIBLE_CHANGES).map((c, i) => (
                              <li key={i}>• {c}</li>
                            ))}
                          </ul>
                        </details>
                      </li>
                    )}
                  </ul>
                )}
                {d.problems.length > 0 && (
                  <div className="mt-3">
                    <ErrorList title="Chưa lưu được trường này:" errors={d.problems} />
                  </div>
                )}
              </article>
            );
          })}
          {drafts.length > 0 && (
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={saveAll}
                disabled={busy !== null || pending.length === 0}
                className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-6 text-sm font-bold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                {busy === "saving" && <Loader2 className="h-4 w-4 animate-spin" />}
                {busy === "saving" ? "Đang lưu, đừng đóng trang…" : `Lưu ${pending.length} trường đã chọn`}
              </button>
              {savedCount > 0 && (
                <p aria-live="polite" className="text-sm font-semibold text-emerald-700">
                  Đã lưu {savedCount} trường, web đã cập nhật.
                </p>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
