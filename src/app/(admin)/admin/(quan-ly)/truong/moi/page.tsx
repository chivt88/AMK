import { UniversityForm } from "@/features/admin/components/university-form";
import { emptyUniversity } from "@/features/admin/draft";
import { getMajorNames } from "@/features/admin/queries";

export default async function NewUniversityPage() {
  const majorNames = await getMajorNames();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-gray-900">Thêm trường mới</h1>
      <UniversityForm initial={emptyUniversity()} majorNames={majorNames} />
    </div>
  );
}
