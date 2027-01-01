"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CheckCircle2, Paperclip, Send, Upload, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { finishSubmission, lookupDossier, startSubmission, type LookupResult, type PreviousFile } from "../actions";
import { CONSENT_CHECK_LABEL, CONSENT_INTRO, CONSENT_POINTS, CONSENT_TITLE } from "../consent";
import {
  ALL_FIELDS,
  DOCUMENT_TYPES,
  DOSSIER_BUCKET,
  FIELD_GROUPS,
  FILE_TYPES,
  MAX_FILES,
  MAX_FILE_BYTES,
  fileExtension,
  type CaptureType,
  type DocumentType,
  type FormField,
} from "../fields";
import { maskDate, toCode, toLatinName, toPhone, vnDateTime } from "../format";
import { fieldError, type Identity } from "../schema";
import { DuplicateDialog, type Verified } from "./duplicate-dialog";

const inputClass =
  "min-h-11 w-full rounded-lg border bg-white px-3 py-2 text-base text-gray-900 placeholder:text-gray-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 sm:text-sm";

interface DocState {
  capture: CaptureType;
  notarized: boolean;
  files: File[];
}

const EMPTY_DOC: DocState = { capture: "photo", notarized: false, files: [] };
const ACCEPT = Object.keys(FILE_TYPES).map((e) => `.${e}`).join(",");

/** Chuẩn hóa ngay khi gõ. Tên để yên khoảng trắng cuối để còn gõ tiếp. */
function formatInput(field: FormField, value: string): string {
  if (field.kind === "latinName") return toLatinName(value);
  if (field.kind === "code") return toCode(value);
  if (field.kind === "phone") return toPhone(value);
  if (field.kind === "date" || field.kind === "month") return maskDate(value, field.kind);
  return value;
}

// Viết đủ tên lớp để Tailwind nhận ra
const LG_SPAN: Record<number, string> = {
  2: "lg:col-span-2",
  3: "lg:col-span-3",
  4: "lg:col-span-4",
  5: "lg:col-span-5",
  6: "lg:col-span-6",
  7: "lg:col-span-7",
  12: "lg:col-span-12",
};

const IDENTITY_FIELDS = ["full_name", "phone", "passport_no", "birth_date"] as const;

/** Bốn ô nhận dạng, chỉ khi đã nhập đủ và đúng. */
function identityOf(values: Record<string, string>): Identity | null {
  const ready = IDENTITY_FIELDS.every((name) => {
    const field = ALL_FIELDS.find((f) => f.name === name)!;
    return values[name]?.trim() && fieldError(field, values[name]) === null;
  });
  if (!ready) return null;
  const { full_name, phone, passport_no, birth_date } = values;
  return { full_name: full_name.trim(), phone, passport_no, birth_date };
}

// Bộ gõ tiếng Việt ghép chữ: chỉ đổi tên sang không dấu khi rời ô, tránh mất chữ
const formatWhileTyping = (field: FormField, value: string) =>
  field.kind === "latinName" ? value.toUpperCase() : formatInput(field, value);

function FieldInput({
  field,
  value,
  error,
  onChange,
  onCommit,
}: {
  field: FormField;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  /** Rời ô: giá trị đã chuẩn hóa xong. */
  onCommit: (value: string) => void;
}) {
  const hint =
    field.hint ?? (field.kind === "date" ? "Năm-tháng-ngày" : field.kind === "month" ? "Năm-tháng" : undefined);
  const common = {
    id: field.name,
    name: field.name,
    value,
    "aria-invalid": Boolean(error),
    "aria-describedby": error || hint ? `${field.name}-note` : undefined,
    className: `${inputClass} ${error ? "border-red-500" : "border-gray-300"}`,
  };
  return (
    <div className={`${field.half ? "col-span-6" : "col-span-12"} ${field.cols >= 6 ? "sm:col-span-12" : "sm:col-span-6"} ${LG_SPAN[field.cols]}`}>
      <label htmlFor={field.name} className="mb-1 block text-sm font-semibold text-gray-800">
        {field.label}
        {field.required && <span className="text-brand"> *</span>}
      </label>
      {field.kind === "select" ? (
        <select {...common} onChange={(e) => onChange(e.target.value)}>
          <option value="">— Chọn —</option>
          {field.options?.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : field.kind === "textarea" ? (
        <textarea {...common} rows={3} maxLength={3000} placeholder={field.placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input
          {...common}
          type={field.kind === "email" ? "email" : field.kind === "phone" ? "tel" : "text"}
          inputMode={field.kind === "date" || field.kind === "month" ? "numeric" : field.kind === "gpa" ? "decimal" : undefined}
          maxLength={200}
          placeholder={field.placeholder ?? (field.kind === "date" ? "2007-01-25" : field.kind === "month" ? "2025-06" : undefined)}
          onChange={(e) => onChange(formatWhileTyping(field, e.target.value))}
          onBlur={(e) => {
            const done = formatInput(field, e.target.value).trim();
            onChange(done);
            onCommit(done);
          }}
        />
      )}
      {(error || hint) && (
        <p id={`${field.name}-note`} className={`mt-1 text-xs ${error ? "font-semibold text-red-600" : "text-gray-500"}`}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}

function DocumentRow({
  type,
  state,
  onChange,
  onError,
}: {
  type: DocumentType;
  state: DocState;
  onChange: (next: DocState) => void;
  onError: (message: string) => void;
}) {
  function addFiles(list: FileList | null) {
    const picked = Array.from(list ?? []);
    const bad = picked.find((f) => f.size > MAX_FILE_BYTES || f.size === 0 || !(fileExtension(f.name) in FILE_TYPES));
    onError(bad ? `"${bad.name}" không nhận được: chỉ nhận ảnh, PDF, Word, Excel, tối đa 10 MB mỗi file.` : "");
    const good = picked.filter((f) => f.size > 0 && f.size <= MAX_FILE_BYTES && fileExtension(f.name) in FILE_TYPES);
    if (good.length > 0) onChange({ ...state, files: [...state.files, ...good] });
  }

  return (
    <li className="border-t border-gray-100 py-0.5">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[13px] font-semibold text-gray-900">{type.label}</p>
          {type.hint && <p className="text-[11px] text-gray-500">{type.hint}</p>}
        </div>
        {/* Nút nhìn thấp, vùng bấm vẫn cao 44px */}
        <label className="group inline-flex h-11 shrink-0 cursor-pointer items-center">
          <span className="inline-flex h-7 items-center gap-1 rounded-md border border-brand px-2 text-xs font-semibold text-brand group-hover:bg-brand-tint group-focus-within:ring-2 group-focus-within:ring-brand/40">
            <Upload className="h-3.5 w-3.5" />
            Chọn file
          </span>
          <input
            type="file"
            multiple
            accept={ACCEPT}
            className="sr-only"
            aria-label={`Chọn file cho ${type.label}`}
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
      </div>

      {state.files.length > 0 && (
        <div className="mt-1">
          <ul className="space-y-1">
            {state.files.map((file, i) => (
              <li key={`${file.name}-${i}`} className="flex items-center gap-2 rounded-lg bg-gray-50 pl-3 text-xs text-gray-700">
                <Paperclip className="h-3.5 w-3.5 shrink-0" />
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
                <span className="shrink-0 text-gray-500">{(file.size / 1024 / 1024).toFixed(1)} MB</span>
                <button
                  type="button"
                  aria-label={`Bỏ file ${file.name}`}
                  onClick={() => onChange({ ...state, files: state.files.filter((_, n) => n !== i) })}
                  className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-gray-500 hover:text-brand"
                >
                  <X className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </li>
  );
}

export function DossierForm() {
  const [values, setValues] = useState<Record<string, string>>({});
  const [docs, setDocs] = useState<Record<string, DocState>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState("");
  const [doneCode, setDoneCode] = useState("");
  const [question, setQuestion] = useState<(NonNullable<LookupResult> & { key: string }) | null>(null);
  // Đang sửa hồ sơ cũ: 4 ô lúc nạp (để xác nhận lại khi hết hạn) và file đã gửi
  const [editing, setEditing] = useState<{ identity: Identity; files: PreviousFile[] } | null>(null);
  const [keptFileIds, setKeptFileIds] = useState<number[]>([]);
  const editToken = useRef("");
  const latest = useRef(values);
  latest.current = values;
  const lookups = useRef(new Map<string, Promise<LookupResult>>()); // mỗi tổ hợp 4 ô tra một lần
  const declined = useRef(new Set<string>()); // tổ hợp đã chọn "Nhập hồ sơ mới"

  const fileCount = Object.values(docs).reduce((n, d) => n + d.files.length, 0);
  const dirty = !doneCode && (Object.values(values).some(Boolean) || fileCount > 0);

  // Không lưu nháp vào máy (có số hộ chiếu), nên cảnh báo trước khi đóng trang
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  /** Tra xem đã từng gửi chưa. Trả về true nếu đang mở hộp hỏi. */
  async function checkDuplicate(identity: Identity | null): Promise<boolean> {
    if (!identity || editToken.current) return false;
    const key = JSON.stringify(identity);
    if (declined.current.has(key)) return false;
    let pending = lookups.current.get(key);
    if (!pending) {
      pending = lookupDossier(identity);
      lookups.current.set(key, pending);
    }
    let found: LookupResult;
    try {
      found = await pending;
    } catch (error) {
      console.error(error); // không tra được thì vẫn cho gửi
      lookups.current.delete(key);
      return false;
    }
    // Khách đã sửa ô khác trong lúc chờ thì bỏ qua kết quả cũ
    const current = identityOf(latest.current);
    if (!found || editToken.current || declined.current.has(key)) return false;
    if (!current || JSON.stringify(current) !== key) return false;
    setQuestion({ ...found, key });
    return true;
  }

  const commit = (name: string, value: string) => {
    latest.current = { ...latest.current, [name]: value };
    void checkDuplicate(identityOf(latest.current));
  };

  /** Xác nhận đúng: nạp lại mọi ô đã lưu. File đang chọn giữ nguyên. */
  function openOld(result: Verified) {
    const identity = identityOf(result.values) ?? identityOf(values);
    editToken.current = result.editToken;
    // Đang sửa dở mà hết hạn thì chỉ lấy mã mới, không ghi đè những gì vừa sửa
    if (!editing) {
      setValues(result.values);
      setErrors({});
      setKeptFileIds(result.files.map((f) => f.file_id));
    }
    if (identity) setEditing({ identity: editing?.identity ?? identity, files: result.files });
    setQuestion(null);
    setMessage("");
  }

  /** Mã sửa hết hạn: hỏi lại câu xác minh. */
  async function verifyAgain() {
    editToken.current = "";
    if (!editing) return;
    lookups.current.clear();
    declined.current.clear();
    const found = await lookupDossier(editing.identity);
    if (found) setQuestion({ ...found, key: JSON.stringify(editing.identity) });
  }

  async function upload(): Promise<string> {
    const selected = DOCUMENT_TYPES.flatMap((type) => {
      const state = docs[type.code] ?? EMPTY_DOC;
      return state.files.map((file) => ({ file, type: type.code, state }));
    });
    setProgress("Đang gửi thông tin…");
    const started = await startSubmission({
      details: values,
      consent: true,
      website,
      edit_token: editToken.current || undefined,
      kept_file_ids: editing ? keptFileIds : undefined,
      files: selected.map(({ file, type, state }) => ({
        doc_type: type,
        capture_type: state.capture,
        is_notarized: state.notarized,
        original_name: file.name.slice(-200),
        size_bytes: file.size,
      })),
    });
    if (!started.ok) {
      if (started.expired) await verifyAgain();
      throw new Error(started.error);
    }
    editToken.current = started.editToken; // bấm "Gửi lại" vẫn là hồ sơ này

    const storage = createClient().storage.from(DOSSIER_BUCKET);
    for (const [i, { path, token }] of started.uploads.entries()) {
      const { file } = selected[i];
      setProgress(`Đang tải file ${i + 1}/${selected.length}…`);
      const { error } = await storage.uploadToSignedUrl(path, token, file, {
        contentType: FILE_TYPES[fileExtension(file.name)],
      });
      if (error) throw new Error(`Chưa tải được file "${file.name}". Kiểm tra mạng rồi bấm Gửi lại.`);
    }
    const finished = await finishSubmission(started.id);
    if (!finished.ok) throw new Error(finished.error);
    return started.id.slice(0, 8).toUpperCase();
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    const found: Record<string, string> = {};
    for (const field of ALL_FIELDS) {
      const error = fieldError(field, values[field.name] ?? "");
      if (error) found[field.name] = error;
    }
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setMessage("Có ô chưa đúng, hãy xem dòng chữ đỏ.");
      const input = document.getElementById(first);
      input?.closest("details")?.setAttribute("open", "");
      input?.focus();
      return;
    }
    if (fileCount > MAX_FILES) return setMessage(`Mỗi lần gửi tối đa ${MAX_FILES} file.`);
    if (!consent) return setMessage("Hãy tick ô đồng ý cho AMK xử lý hồ sơ.");

    // Đang sửa hồ sơ cũ mà mã đã hết hạn: xác nhận lại, không lặng lẽ tạo hồ sơ thứ hai
    if (editing && !editToken.current) {
      setMessage("Phiên sửa hồ sơ đã hết hạn. Hãy xác nhận lại.");
      return void verifyAgain().catch(console.error);
    }

    setMessage("");
    setProgress("Đang kiểm tra…");
    if (await checkDuplicate(identityOf(values))) return setProgress("");
    try {
      setDoneCode(await upload());
    } catch (error) {
      console.error(error);
      // Lỗi mạng từ trình duyệt là TypeError bằng tiếng Anh, không hiện cho khách
      const readable = error instanceof Error && !(error instanceof TypeError) && error.message;
      setMessage(readable || "Mất kết nối. Hãy kiểm tra mạng rồi bấm Gửi lại.");
    } finally {
      setProgress("");
    }
  }

  if (doneCode) {
    return (
      <div role="status" className="rounded-2xl border border-green-200 bg-white p-8 text-center shadow-sm">
        <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
        <h2 className="mt-3 text-xl font-bold text-gray-900">AMK đã nhận hồ sơ của bạn</h2>
        <p className="mt-2 text-sm text-gray-700">
          Mã hồ sơ: <strong>{doneCode}</strong>. Chuyên viên sẽ liên hệ qua số điện thoại bạn đã nhập.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-5 inline-flex min-h-11 items-center rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-800 hover:bg-gray-100"
        >
          Gửi thêm hồ sơ khác
        </button>
      </div>
    );
  }

  const busy = progress !== "";

  return (
    <>
    {question && !busy && (
      <DuplicateDialog
        key={question.token}
        question={question}
        onVerified={openOld}
        onNew={() => {
          declined.current.add(question.key);
          setEditing(null); // đang xác nhận lại mà chọn hồ sơ mới
          setQuestion(null);
        }}
        onExpired={() => {
          lookups.current.delete(question.key);
          setQuestion(null);
        }}
      />
    )}
    <form onSubmit={submit} noValidate className="space-y-5">
      {editing && (
        <p role="status" className="rounded-lg border-l-4 border-green-600 bg-green-50 px-3 py-2 text-sm text-gray-800">
          Bạn đang sửa hồ sơ đã gửi. Sửa các ô cần đổi, thêm file mới nếu có, rồi bấm Gửi. AMK vẫn giữ các bản cũ.
        </p>
      )}
      {FIELD_GROUPS.map((group, i) => (
        <details key={group.title} open={i === 0} className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <summary className="flex min-h-11 cursor-pointer items-center px-5 py-4 text-base font-bold text-gray-900 sm:px-8">
            {i + 1}. {group.title}
          </summary>
          <div className="px-5 pb-6 sm:px-8">
            {group.note && <p className="mb-3 text-xs text-gray-500">{group.note}</p>}
            <div className="grid grid-cols-12 gap-x-3 gap-y-3">
              {group.fields.map((field) => (
                <FieldInput
                  key={field.name}
                  field={field}
                  value={values[field.name] ?? ""}
                  error={errors[field.name]}
                  onCommit={(value) => commit(field.name, value)}
                  onChange={(value) => {
                    setValues((v) => ({ ...v, [field.name]: value }));
                    setErrors(({ [field.name]: _removed, ...rest }) => rest);
                  }}
                />
              ))}
            </div>
          </div>
        </details>
      ))}

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
        <h2 className="text-base font-bold text-gray-900">Tải giấy tờ lên</h2>
        <p className="mt-2 rounded-lg border-l-4 border-brand bg-brand-tint px-3 py-2 text-xs leading-relaxed text-gray-800">
          Ưu tiên theo thứ tự bản công chứng/bảo lãnh lãnh sự &gt; bản scan &gt; bản chụp ảnh &gt; bản photo; chụp thẳng,
          đủ 4 góc, rõ chữ và dấu, đủ các trang. Nhận ảnh, PDF, Word, Excel, tối đa 10 MB mỗi file. Chưa đủ giấy tờ vẫn
          gửi được, có thể bổ sung sau.
        </p>
        {editing && editing.files.length > 0 && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50/70 p-3">
            <h3 className="text-sm font-semibold text-gray-900">
              Đã gửi trước đây ({keptFileIds.length}/{editing.files.length} được giữ lại)
            </h3>
            <p className="mt-0.5 text-xs text-amber-800">
              Vì lý do bảo mật, hệ thống chỉ hiển thị tên file và ngày tải lên. Bạn có thể bấm gỡ file cũ nếu muốn thay bằng file mới ở bên dưới (AMK vẫn lưu bản cũ).
            </p>
            <ul className="mt-2 divide-y divide-amber-200/70 text-xs">
              {editing.files.map((file) => {
                const kept = keptFileIds.includes(file.file_id);
                const docLabel = DOCUMENT_TYPES.find((d) => d.code === file.doc_type)?.label ?? file.doc_type;
                return (
                  <li key={file.file_id} className="flex items-center justify-between gap-3 py-1.5">
                    <div className={kept ? "break-all text-gray-800" : "break-all text-gray-400 line-through"}>
                      <span className="font-semibold">{docLabel}</span>
                      {" · "}
                      {file.original_name} · {vnDateTime(file.uploaded_at)}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setKeptFileIds((prev) =>
                          kept ? prev.filter((id) => id !== file.file_id) : [...prev, file.file_id],
                        )
                      }
                      className={`inline-flex min-h-11 shrink-0 items-center rounded-lg px-3 text-xs font-semibold ${
                        kept
                          ? "border border-red-200 bg-white text-red-600 hover:bg-red-50"
                          : "border border-emerald-200 bg-white text-emerald-700 hover:bg-emerald-50"
                      }`}
                    >
                      {kept ? "Gỡ khỏi lần nộp này" : "Giữ lại"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
        <ul className="mt-2 grid content-start items-start gap-x-8 md:grid-cols-2">
          {DOCUMENT_TYPES.map((type) => (
            <DocumentRow
              key={type.code}
              type={type}
              state={docs[type.code] ?? EMPTY_DOC}
              onChange={(next) => setDocs((d) => ({ ...d, [type.code]: next }))}
              onError={setMessage}
            />
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
        <h2 className="text-base font-bold text-gray-900">{CONSENT_TITLE}</h2>
        <p className="mt-2 text-sm text-gray-600">{CONSENT_INTRO}</p>
        <div
          role="region"
          aria-label={CONSENT_TITLE}
          tabIndex={0}
          className="mt-3 max-h-64 space-y-3 overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-brand/40"
        >
          {CONSENT_POINTS.map((point) => (
            <div key={point.heading}>
              <h3 className="font-semibold text-gray-900">{point.heading}</h3>
              <p className="mt-0.5 whitespace-pre-line">{point.body}</p>
            </div>
          ))}
        </div>
        <label className="mt-3 flex min-h-11 items-start gap-3 text-sm text-gray-800">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-brand" />
          <span>
            {CONSENT_CHECK_LABEL} <span className="text-brand">*</span>
          </span>
        </label>

        {/* Ô bẫy bot, người dùng không thấy */}
        <input
          type="text"
          name="website"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0"
        />

        <p role="alert" className="mt-3 text-sm font-semibold text-red-600">
          {message}
        </p>
        <button
          type="submit"
          disabled={busy}
          className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60 sm:w-auto"
        >
          <Send className="h-4 w-4" />
          {busy ? progress : `Gửi hồ sơ${fileCount > 0 ? ` (${fileCount} file)` : ""}`}
        </button>
      </section>
    </form>
    </>
  );
}
