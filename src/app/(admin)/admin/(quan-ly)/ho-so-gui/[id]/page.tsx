import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import { requireAdminClient } from "@/features/admin/auth";
import { markSubmission } from "@/features/dossier/admin-actions";
import { ALL_FIELDS, CAPTURE_TYPES, DOCUMENT_TYPES, DOSSIER_BUCKET, fileExtension } from "@/features/dossier/fields";
import { vnDateTime, vnStamp } from "@/features/dossier/format";

const LINK_SECONDS = 600;

interface Version {
  student_sk: number;
  full_name: string;
  birth_date: string;
  passport_no: string;
  phone: string;
  details: Record<string, string>;
  eff_date: string;
  exp_date: string;
}

const valuesOf = ({ details, full_name, birth_date, passport_no, phone }: Version): Record<string, string> => ({
  ...details,
  full_name,
  birth_date,
  passport_no,
  phone,
});

function ValueList({ values }: { values: Record<string, string> }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
      {ALL_FIELDS.filter((f) => values[f.name]).map((f) => (
        <div key={f.name} className={f.cols === 12 || f.kind === "textarea" ? "sm:col-span-2 lg:col-span-3" : ""}>
          <dt className="text-xs font-semibold text-gray-500">{f.label}</dt>
          <dd className="whitespace-pre-wrap break-words text-sm text-gray-900">{values[f.name]}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function SubmissionPage({ params }: { params: Promise<{ id: string }> }) {
  const supabase = await requireAdminClient();
  const id = z.uuid().safeParse((await params).id);
  if (!id.success) notFound();
  const [versions, submissions, stored] = await Promise.all([
    supabase.from("dim_student").select("*").eq("dossier_id", id.data).order("student_sk", { ascending: false }),
    supabase.from("fct_submission").select("submission_id, status").eq("dossier_id", id.data).order("submitted_at", { ascending: false }),
    supabase.from("fct_file").select("*").eq("dossier_id", id.data).order("uploaded_at").order("file_id"),
  ]);
  if (versions.error || submissions.error || stored.error) throw new Error("Chưa đọc được hồ sơ, hãy thử lại.");
  const [current, ...older] = versions.data as Version[];
  if (!current) notFound();
  const latest = submissions.data[0];

  const order = DOCUMENT_TYPES.map((d) => d.code);
  const files = await Promise.all(
    [...stored.data]
      .sort((a, b) => order.indexOf(a.doc_type) - order.indexOf(b.doc_type))
      .map(async (f, i) => {
        const label = DOCUMENT_TYPES.find((d) => d.code === f.doc_type)?.label ?? f.doc_type;
        // Tên tải về: thứ tự, loại giấy, tên học viên, ngày giờ tải lên (giờ Việt Nam)
        const download = `${String(i + 1).padStart(2, "0")}_${label.replace(/[\\/:*?"<>|]/g, "-")}_${current.full_name}_${vnStamp(f.uploaded_at)}.${fileExtension(f.path)}`;
        const signed = await supabase.storage.from(DOSSIER_BUCKET).createSignedUrl(f.path, LINK_SECONDS, { download });
        return { ...f, label, url: signed.data?.signedUrl };
      }),
  );

  return (
    <div className="space-y-5">
      <Link href="/admin/ho-so-gui" className="text-sm font-semibold text-brand">← Danh sách hồ sơ</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">{current.full_name}</h1>
          <p className="text-xs text-gray-500">Bản mới nhất, từ {vnDateTime(current.eff_date)}</p>
        </div>
        {(latest?.status === "new" || latest?.status === "done") && (
          <form action={markSubmission}>
            <input type="hidden" name="id" value={latest.submission_id} />
            <input type="hidden" name="status" value={latest.status === "done" ? "new" : "done"} />
            <button type="submit" className="min-h-11 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark">
              {latest.status === "done" ? "Đánh dấu chưa xử lý" : "Đánh dấu đã xử lý"}
            </button>
          </form>
        )}
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <ValueList values={valuesOf(current)} />
      </div>

      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <h2 className="text-base font-bold text-gray-900">Giấy tờ ({files.length})</h2>
        <p className="mt-1 text-xs text-gray-500">
          Gồm mọi file của mọi lần gửi. Đường tải có hiệu lực 10 phút, hết hạn thì tải lại trang.
        </p>
        <ul className="mt-2 divide-y divide-gray-200">
          {files.map((f) => (
            <li key={f.file_id} className="flex flex-wrap items-center gap-x-3 py-2 text-sm">
              <span className="font-semibold text-gray-900">{f.label}</span>
              <span className="min-w-0 break-all text-gray-500">{f.original_name}</span>
              <span className="text-xs text-gray-500">
                {vnDateTime(f.uploaded_at)} · {CAPTURE_TYPES.find((c) => c.value === f.capture_type)?.label}
                {f.is_notarized && " · Đã công chứng"}
              </span>
              {f.url ? (
                <a href={f.url} className="ml-auto inline-flex min-h-11 items-center font-semibold text-brand underline">Tải về</a>
              ) : (
                <span className="ml-auto text-red-600">Chưa tải lên được</span>
              )}
            </li>
          ))}
        </ul>
      </section>

      {older.length > 0 && (
        <section className="rounded-xl border border-gray-200 bg-white p-5">
          <h2 className="text-base font-bold text-gray-900">Các phiên bản trước ({older.length})</h2>
          {older.map((v) => (
            <details key={v.student_sk} className="mt-2 border-t border-gray-200">
              <summary className="flex min-h-11 cursor-pointer items-center text-sm font-semibold text-gray-800">
                {vnDateTime(v.eff_date)} đến {vnDateTime(v.exp_date)}
              </summary>
              <ValueList values={valuesOf(v)} />
            </details>
          ))}
        </section>
      )}
    </div>
  );
}
