import { ExcelImport } from "@/features/admin/components/excel-import";

export default function ExcelImportPage() {
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Nhập dữ liệu từ Excel</h1>
        <p className="mt-1 text-sm text-gray-600">Một file điền được nhiều trường, thêm mới hoặc cập nhật đều được.</p>
      </div>
      <ExcelImport />
    </div>
  );
}
