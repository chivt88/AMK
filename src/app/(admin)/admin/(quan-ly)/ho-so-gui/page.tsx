import Link from "next/link";
import { requireAdminClient } from "@/features/admin/auth";
import { vnDateTime } from "@/features/dossier/format";

const STATUS_LABELS: Record<string, string> = { uploading: "Chưa gửi xong", new: "Mới", done: "Đã xử lý", failed: "Gửi lỗi" };

export default async function SubmissionsPage() {
  const supabase = await requireAdminClient();
  const { data, error } = await supabase
    .from("dossier_current")
    .select("dossier_id, full_name, phone, passport_no, status, submitted_at, file_count, version_count")
    .order("submitted_at", { ascending: false })
    .limit(200);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Hồ sơ gửi đến</h1>
        <p className="mt-1 text-sm text-gray-600">
          Mỗi dòng là bản mới nhất của một hồ sơ. Các bản cũ và mọi file được giữ lại, không xóa.
        </p>
      </div>
      {error ? (
        <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          Chưa đọc được dữ liệu. Nếu vừa cài đặt, hãy chạy migration <code>20270101000000_dossier_history.sql</code>.
        </p>
      ) : data.length === 0 ? (
        <p className="rounded-lg border border-gray-200 bg-white p-6 text-sm text-gray-600">Chưa có hồ sơ nào.</p>
      ) : (
        <ul className="divide-y divide-gray-200 rounded-xl border border-gray-200 bg-white">
          {data.map((s) => (
            <li key={s.dossier_id}>
              <Link href={`/admin/ho-so-gui/${s.dossier_id}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 p-4 text-sm hover:bg-gray-50">
                <span className="font-bold text-gray-900">{s.full_name}</span>
                <span className="text-gray-600">{s.phone}</span>
                <span className="text-gray-600">{s.passport_no}</span>
                <span className="text-gray-500">{s.file_count} file</span>
                {s.version_count > 1 && <span className="text-gray-500">{s.version_count} phiên bản</span>}
                <span className="ml-auto text-gray-500">{vnDateTime(s.submitted_at)}</span>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${s.status === "new" ? "bg-brand-tint text-brand" : "bg-gray-100 text-gray-600"}`}>
                  {STATUS_LABELS[s.status]}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
