"use client";

import { useState, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";

export const inputClass =
  "min-h-11 w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-base text-gray-900 placeholder:text-gray-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 sm:text-sm";

export function Field({
  label,
  hint,
  required,
  wide,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <label className={`block ${wide ? "sm:col-span-2 lg:col-span-3" : ""}`}>
      <span className="mb-1 block text-sm font-semibold text-gray-800">
        {label}
        {required && <span className="text-brand"> *</span>}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-gray-500">{hint}</span>}
    </label>
  );
}

export function FieldGrid({ children }: { children: ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

export function TextInput({
  value,
  onChange,
  placeholder,
  list,
}: {
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  list?: string;
}) {
  return (
    <input
      type="text"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      list={list}
      className={inputClass}
    />
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 3,
}: {
  value: string | null;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
}) {
  return (
    <textarea
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      rows={rows}
      className={inputClass}
    />
  );
}

/** Mỗi dòng một ý, lưu thành danh sách. */
export function LinesInput({ value, onChange }: { value: string[]; onChange: (value: string[]) => void }) {
  return <TextArea value={value.join("\n")} onChange={(v) => onChange(v ? v.split("\n") : [])} />;
}

function parseNumber(text: string, decimal: boolean): number | null {
  const cleaned = decimal ? text.replace(",", ".").replace(/[^\d.]/g, "") : text.replace(/\D/g, "");
  if (!cleaned) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

/** Tự chấm phân cách hàng nghìn khi gõ xong: 3200000 → 3.200.000 */
export function NumberInput({
  value,
  onChange,
  decimal = false,
  placeholder,
}: {
  value: number | null;
  onChange: (value: number | null) => void;
  decimal?: boolean;
  placeholder?: string;
}) {
  const [typing, setTyping] = useState<string | null>(null);
  return (
    <input
      type="text"
      inputMode={decimal ? "decimal" : "numeric"}
      value={typing ?? value?.toLocaleString("vi-VN") ?? ""}
      onFocus={() => setTyping(value === null ? "" : String(value).replace(".", ","))}
      onBlur={() => setTyping(null)}
      onChange={(e) => {
        setTyping(e.target.value);
        onChange(parseNumber(e.target.value, decimal));
      }}
      placeholder={placeholder ?? "Chưa có"}
      className={inputClass}
    />
  );
}

export function DateInput({ value, onChange }: { value: string | null; onChange: (value: string | null) => void }) {
  return (
    <input
      type="date"
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value || null)}
      className={inputClass}
    />
  );
}

export function SelectInput({
  value,
  onChange,
  options,
  emptyLabel,
}: {
  value: string;
  onChange: (value: string) => void;
  options: Record<string, string>;
  /** Có thì thêm lựa chọn trống, vd. "Chưa rõ" */
  emptyLabel?: string;
}) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)} className={inputClass}>
      {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
      {Object.entries(options).map(([key, label]) => (
        <option key={key} value={key}>
          {label}
        </option>
      ))}
    </select>
  );
}

const YES_NO = { true: "Có", false: "Không" };

export function YesNoInput({
  value,
  onChange,
  options = YES_NO,
  emptyLabel = "Chưa rõ",
}: {
  value: boolean | null;
  onChange: (value: boolean | null) => void;
  options?: Record<"true" | "false", string>;
  emptyLabel?: string;
}) {
  return (
    <SelectInput
      value={value === null ? "" : String(value)}
      onChange={(v) => onChange(v === "" ? null : v === "true")}
      options={options}
      emptyLabel={emptyLabel}
    />
  );
}

export function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
        {description && <p className="mt-0.5 text-sm text-gray-600">{description}</p>}
      </div>
      {children}
    </section>
  );
}

export function ItemCard({
  title,
  removeLabel,
  onRemove,
  children,
}: {
  title: string;
  removeLabel: string;
  onRemove: () => void;
  children: ReactNode;
}) {
  return (
    <div className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold text-gray-900">{title}</h3>
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`${removeLabel}? Trên web chỉ mất sau khi bạn bấm Lưu.`)) onRemove();
          }}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-red-700"
        >
          <Trash2 className="h-4 w-4" />
          Xóa
        </button>
      </div>
      {children}
    </div>
  );
}

export function AddButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-dashed border-brand/50 bg-brand-tint px-4 text-sm font-bold text-brand hover:border-brand"
    >
      <Plus className="h-4 w-4" />
      {children}
    </button>
  );
}

export function ErrorList({ title, errors }: { title: string; errors: string[] }) {
  if (errors.length === 0) return null;
  return (
    <div role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
      <p className="font-bold">{title}</p>
      <ul className="mt-1 list-disc space-y-0.5 pl-5">
        {errors.map((e) => (
          <li key={e}>{e}</li>
        ))}
      </ul>
    </div>
  );
}
