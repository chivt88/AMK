import Link from "next/link";
import { notFound } from "next/navigation";
import { FileDown } from "lucide-react";
import { UniversityForm } from "@/features/admin/components/university-form";
import { getAdminUniversity, getMajorNames } from "@/features/admin/queries";

export default async function EditUniversityPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ moi?: string }>;
}) {
  const [{ slug }, { moi }] = await Promise.all([params, searchParams]);
  const [university, majorNames] = await Promise.all([getAdminUniversity(slug), getMajorNames()]);
  if (!university) notFound();
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link href="/admin" className="inline-flex min-h-11 items-center text-sm font-semibold text-gray-600 hover:text-brand">
            ← Danh sách trường
          </Link>
          <h1 className="text-2xl font-extrabold text-gray-900">{university.name_vi}</h1>
        </div>
        <a
          href={`/api/admin/excel?truong=${slug}`}
          target="_blank"
          className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-700 hover:border-brand hover:text-brand"
        >
          <FileDown className="h-4 w-4" />
          Tải trường này ra Excel
        </a>
      </div>
      <UniversityForm key={slug} initial={university} majorNames={majorNames} justCreated={moi === "1"} />
    </div>
  );
}
