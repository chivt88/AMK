"use client";

import { useState, useMemo, useEffect } from "react";
import {
  Search,
  MapPin,
  Bookmark,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  RotateCcw,
} from "lucide-react";
import type { University } from "../types";

const REGION_LABELS: Record<string, string> = {
  all: "Tất cả khu vực",
  seoul_metro: "Seoul & Vùng thủ đô",
  chungcheong: "Miền Trung (Daejeon / Chungcheong)",
  gyeongsang: "Miền Nam (Daegu / Busan)",
  jeolla: "Jeolla (Gwangju)",
  gangwon: "Gangwon",
};

function formatKrw(amount: number | null | undefined): string {
  if (!amount) return "Đang cập nhật";
  return `${amount.toLocaleString("vi-VN")} KRW`;
}

export function UniversityExplorer({
  universities,
  onSavedCountChange,
}: {
  universities: University[];
  onSavedCountChange?: (count: number) => void;
}) {
  const [query, setQuery] = useState("");
  const [region, setRegion] = useState("all");
  const [city, setCity] = useState("all");
  const [track, setTrack] = useState("all");

  // 1-minute profile self-assessment
  const [gpa, setGpa] = useState<number>(7.2);
  const [gapYears, setGapYears] = useState<number>(1);
  const [topik, setTopik] = useState<number>(2);
  const [budgetM, setBudgetM] = useState<number>(200);
  const [showMatching, setShowMatching] = useState(false);

  // Saved shortlist (max 4 for comparison)
  const [savedSlugs, setSavedSlugs] = useState<string[]>([
    "hanyang-university",
    "konkuk-university",
  ]);
  const [mobileCompareIdx, setMobileCompareIdx] = useState(0);

  useEffect(() => {
    onSavedCountChange?.(savedSlugs.length);
  }, [savedSlugs, onSavedCountChange]);

  const cities = useMemo(() => {
    const set = new Set(universities.map((u) => u.city));
    return ["all", ...Array.from(set)];
  }, [universities]);

  const filtered = useMemo(() => {
    return universities.filter((u) => {
      if (region !== "all" && u.region !== region) return false;
      if (city !== "all" && u.city !== city) return false;
      if (
        track !== "all" &&
        !u.programs.some((p) => p.track_code === track)
      ) {
        return false;
      }
      if (query.trim()) {
        const q = query.toLowerCase();
        const hit =
          u.name_vi.toLowerCase().includes(q) ||
          u.name_en.toLowerCase().includes(q) ||
          u.name_ko.includes(q) ||
          u.city.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });
  }, [universities, region, city, track, query]);

  const matchingResults = useMemo(() => {
    if (!showMatching) return { eligible: [], almost: [] };
    const eligible: { uni: University; note: string }[] = [];
    const almost: { uni: University; gapReason: string }[] = [];

    for (const u of universities) {
      const refProg = u.programs[0];
      const reqGpa = refProg?.min_gpa ?? 6.5;
      const reqGap = refProg?.max_gap_years ?? 2;
      const reqTopik = refProg?.min_topik ?? 0;
      const reqBudgetM = refProg?.estimated_first_year_vnd
        ? Math.round(refProg.estimated_first_year_vnd / 1_000_000)
        : 185;

      const gaps: string[] = [];
      if (gpa < reqGpa) gaps.push(`Thiếu ${(reqGpa - gpa).toFixed(1)} điểm GPA`);
      if (gapYears > reqGap)
        gaps.push(`Vượt ${gapYears - reqGap} năm trống`);
      if (topik < reqTopik)
        gaps.push(`Cần thêm TOPIK ${reqTopik} (hiện tại ${topik})`);
      if (budgetM < reqBudgetM)
        gaps.push(`Ngân sách chênh ~${reqBudgetM - budgetM} triệu VND`);

      if (gaps.length === 0) {
        eligible.push({ uni: u, note: "Đạt các tiêu chí tham khảo hiện tại" });
      } else if (gaps.length === 1) {
        almost.push({ uni: u, gapReason: gaps[0] });
      }
    }
    return { eligible, almost };
  }, [universities, showMatching, gpa, gapYears, topik, budgetM]);

  const toggleSave = (slug: string) => {
    setSavedSlugs((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((s) => s !== slug);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), slug];
      }
      return [...prev, slug];
    });
  };

  const savedUniversities = useMemo(
    () => universities.filter((u) => savedSlugs.includes(u.slug)),
    [universities, savedSlugs]
  );

  const safeMobileIdx =
    savedUniversities.length > 0
      ? Math.min(mobileCompareIdx, savedUniversities.length - 1)
      : 0;
  const activeMobileUni = savedUniversities[safeMobileIdx];

  return (
    <div className="space-y-12">
      {/* 1. Bộ lọc tìm trường */}
      <section
        id="tim-truong"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-gray-200 pb-5 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-tint px-3 py-1 text-xs font-semibold text-brand">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Tra cứu dữ liệu trường
            </span>
            <h2 className="mt-2 text-2xl font-bold text-gray-900 sm:text-3xl">
              Tìm trường Hàn Quốc phù hợp
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Hiển thị {filtered.length} / {universities.length} trường. Bấm lưu
              tối đa 4 trường để đối chiếu bên dưới.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setRegion("all");
              setCity("all");
              setTrack("all");
            }}
            className="inline-flex items-center gap-1.5 self-start rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-100"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại bộ lọc
          </button>
        </div>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Tìm tên trường, thành phố..."
              className="h-11 w-full rounded-lg border border-gray-300 bg-gray-50 pl-9 pr-3 text-sm text-gray-900 focus:border-brand focus:bg-white focus:outline-none"
            />
          </div>

          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            aria-label="Chọn khu vực"
            className="h-11 rounded-lg border border-gray-300 bg-gray-50 px-3 text-sm text-gray-900 focus:border-brand focus:bg-white focus:outline-none"
          >
            {Object.entries(REGION_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>

          <select
            value={city}
            onChange={(e) => setCity(e.target.value)}
            aria-label="Chọn thành phố"
            className="h-11 rounded-lg border border-gray-300 bg-gray-50 px-3 text-sm text-gray-900 focus:border-brand focus:bg-white focus:outline-none"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c === "all" ? "Tất cả thành phố" : c}
              </option>
            ))}
          </select>

          <select
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            aria-label="Chọn hệ đào tạo"
            className="h-11 rounded-lg border border-gray-300 bg-gray-50 px-3 text-sm text-gray-900 focus:border-brand focus:bg-white focus:outline-none"
          >
            <option value="all">Tất cả hệ đào tạo</option>
            <option value="D4-1">Hệ tiếng (D4-1)</option>
            <option value="D-2">Hệ Đại học / Sau ĐH (D-2)</option>
            <option value="D4-6">Hệ nghề (D4-6)</option>
          </select>
        </div>

        {/* Grid thẻ trường */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((uni) => {
            const isSaved = savedSlugs.includes(uni.slug);
            const firstProg = uni.programs[0];
            return (
              <article
                key={uni.slug}
                className="flex flex-col justify-between rounded-xl border border-gray-200 bg-gray-50/70 p-5 transition-colors hover:border-gray-300 hover:bg-white"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-medium text-gray-500">
                        {uni.name_ko}
                      </p>
                      <h3 className="mt-0.5 text-lg font-bold text-gray-900">
                        {uni.name_vi}
                      </h3>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-md bg-gray-200/80 px-2 py-1 text-xs font-semibold text-gray-800">
                      <MapPin className="h-3 w-3 text-brand" />
                      {uni.city}
                    </span>
                  </div>

                  <p className="mt-2 line-clamp-2 text-sm text-gray-600">
                    {uni.summary_vi}
                  </p>

                  <dl className="mt-4 space-y-1.5 border-t border-gray-200 pt-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Học phí tham khảo:</dt>
                      <dd className="font-semibold text-gray-900">
                        {formatKrw(firstProg?.tuition_per_term_krw)} / kỳ
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-gray-500">Tàu điện gần nhất:</dt>
                      <dd className="max-w-[60%] truncate font-medium text-gray-800">
                        {uni.campus_life.nearest_subway}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-4 flex items-center gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => toggleSave(uni.slug)}
                    className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold transition-colors ${
                      isSaved
                        ? "border-brand bg-brand text-white"
                        : "border-gray-300 bg-white text-gray-800 hover:border-brand hover:text-brand"
                    }`}
                  >
                    <Bookmark className="h-3.5 w-3.5" />
                    {isSaved ? "Đã lưu so sánh" : "Lưu so sánh"}
                  </button>
                  <a
                    href={uni.website_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-gray-300 bg-white px-3 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                  >
                    Web trường
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 2. Công cụ Tự đánh giá hồ sơ 1 phút & Nhóm "Chỉ còn thiếu một chút" */}
      <section
        id="tu-danh-gia"
        className="rounded-2xl border border-gray-800 bg-gray-900 p-5 text-white shadow-sm sm:p-8"
      >
        <div className="max-w-2xl">
          <span className="inline-block rounded-full bg-brand/20 px-3 py-1 text-xs font-semibold text-brand-soft">
            Công cụ miễn phí · Không cần nhập số điện thoại
          </span>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
            Tự đánh giá hồ sơ trong 1 phút
          </h2>
          <p className="mt-1 text-sm text-gray-300">
            Hệ thống đối chiếu hồ sơ của bạn để tách rõ nhóm{" "}
            <strong className="text-white">Đủ điều kiện ngay</strong> và nhóm{" "}
            <strong className="text-brand-soft">Chỉ còn thiếu một chút</strong>.
          </p>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="block rounded-xl bg-gray-800 p-4">
            <span className="text-xs font-medium text-gray-400">
              GPA (Thang 10)
            </span>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={gpa}
              onChange={(e) => setGpa(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-base font-bold text-white focus:border-brand focus:outline-none"
            />
          </label>

          <label className="block rounded-xl bg-gray-800 p-4">
            <span className="text-xs font-medium text-gray-400">
              Số năm trống sau tốt nghiệp
            </span>
            <input
              type="number"
              min="0"
              max="10"
              value={gapYears}
              onChange={(e) => setGapYears(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-base font-bold text-white focus:border-brand focus:outline-none"
            />
          </label>

          <label className="block rounded-xl bg-gray-800 p-4">
            <span className="text-xs font-medium text-gray-400">
              Trình độ TOPIK hiện tại
            </span>
            <select
              value={topik}
              onChange={(e) => setTopik(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-base font-bold text-white focus:border-brand focus:outline-none"
            >
              <option value={0}>Chưa có TOPIK (0)</option>
              <option value={1}>TOPIK 1</option>
              <option value={2}>TOPIK 2</option>
              <option value={3}>TOPIK 3</option>
              <option value={4}>TOPIK 4</option>
              <option value={5}>TOPIK 5+</option>
            </select>
          </label>

          <label className="block rounded-xl bg-gray-800 p-4">
            <span className="text-xs font-medium text-gray-400">
              Ngân sách năm đầu (Triệu VND)
            </span>
            <input
              type="number"
              step="10"
              min="100"
              max="500"
              value={budgetM}
              onChange={(e) => setBudgetM(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-gray-700 bg-gray-900 px-3 py-2 text-base font-bold text-white focus:border-brand focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-5">
          <button
            type="button"
            onClick={() => setShowMatching(true)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-brand px-6 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark"
          >
            Xem kết quả gợi ý trường
          </button>
        </div>

        {showMatching && (
          <div className="mt-6 grid gap-6 border-t border-gray-800 pt-6 lg:grid-cols-2">
            <div className="rounded-xl bg-gray-800/80 p-5">
              <h3 className="flex items-center gap-2 text-base font-bold text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
                Đủ điều kiện ngay ({matchingResults.eligible.length} trường)
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-gray-200">
                {matchingResults.eligible.slice(0, 5).map((item) => (
                  <li
                    key={item.uni.slug}
                    className="flex items-center justify-between rounded-lg bg-gray-900/70 px-3 py-2"
                  >
                    <span className="font-semibold">{item.uni.name_vi}</span>
                    <span className="text-xs text-gray-400">
                      {item.uni.city}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl bg-gray-800/80 p-5">
              <h3 className="flex items-center gap-2 text-base font-bold text-amber-300">
                <AlertCircle className="h-5 w-5" />
                Chỉ còn thiếu một chút ({matchingResults.almost.length} trường)
              </h3>
              <ul className="mt-3 space-y-2 text-sm text-gray-200">
                {matchingResults.almost.slice(0, 5).map((item) => (
                  <li
                    key={item.uni.slug}
                    className="flex items-center justify-between gap-2 rounded-lg bg-gray-900/70 px-3 py-2"
                  >
                    <span className="font-semibold">{item.uni.name_vi}</span>
                    <span className="rounded bg-amber-500/20 px-2 py-0.5 text-xs font-medium text-amber-200">
                      {item.gapReason}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </section>

      {/* 3. Bảng so sánh trường: Laptop đa cột / Mobile 2 cột cố định tiêu chí */}
      <section
        id="so-sanh"
        className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
      >
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              So sánh các trường đã lưu ({savedUniversities.length}/4)
            </h2>
            <p className="mt-1 text-sm text-gray-600">
              Trên điện thoại, bấm nút chuyển trường để đối chiếu gọn từng trường
              với cột tiêu chí cố định.
            </p>
          </div>
        </div>

        {savedUniversities.length === 0 ? (
          <p className="mt-6 rounded-xl bg-gray-50 p-6 text-center text-sm text-gray-600">
            Bạn chưa lưu trường nào. Hãy bấm &ldquo;Lưu so sánh&rdquo; ở danh
            sách trường phía trên.
          </p>
        ) : (
          <>
            {/* Laptop: Bảng đa cột */}
            <div className="mt-6 hidden overflow-x-auto lg:block">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="p-4 font-semibold text-gray-700">Tiêu chí</th>
                    {savedUniversities.map((u) => (
                      <th key={u.slug} className="p-4 font-bold text-gray-900">
                        {u.name_vi}
                        <span className="block text-xs font-normal text-gray-500">
                          {u.name_ko}
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  <tr>
                    <td className="p-4 font-medium text-gray-600">Thành phố</td>
                    {savedUniversities.map((u) => (
                      <td key={u.slug} className="p-4 text-gray-900">
                        {u.city}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-medium text-gray-600">
                      Học phí tham khảo
                    </td>
                    {savedUniversities.map((u) => (
                      <td key={u.slug} className="p-4 font-semibold text-brand">
                        {formatKrw(u.programs[0]?.tuition_per_term_krw)} / kỳ
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-medium text-gray-600">Ký túc xá</td>
                    {savedUniversities.map((u) => (
                      <td key={u.slug} className="p-4 text-gray-900">
                        {u.campus_life.dormitory_available
                          ? "Có ký túc xá"
                          : "Đang cập nhật"}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 font-medium text-gray-600">
                      Tàu điện gần nhất
                    </td>
                    {savedUniversities.map((u) => (
                      <td key={u.slug} className="p-4 text-gray-700">
                        {u.campus_life.nearest_subway}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Mobile: 2 cột đối chiếu cố định tiêu chí + nút chuyển trường */}
            <div className="mt-6 lg:hidden">
              <div className="mb-3 flex items-center justify-between rounded-lg bg-gray-100 px-3 py-2">
                <button
                  type="button"
                  onClick={() =>
                    setMobileCompareIdx((i) =>
                      i === 0 ? savedUniversities.length - 1 : i - 1
                    )
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm"
                  aria-label="Trường trước"
                >
                  <ChevronLeft className="h-5 w-5 text-gray-800" />
                </button>
                <span className="text-xs font-bold text-gray-800">
                  Trường {safeMobileIdx + 1} / {savedUniversities.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setMobileCompareIdx(
                      (i) => (i + 1) % savedUniversities.length
                    )
                  }
                  className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white shadow-sm"
                  aria-label="Trường tiếp theo"
                >
                  <ChevronRight className="h-5 w-5 text-gray-800" />
                </button>
              </div>

              {activeMobileUni && (
                <div className="overflow-hidden rounded-xl border border-gray-200">
                  <div className="grid grid-cols-2 border-b border-gray-200 bg-gray-50 text-xs font-bold">
                    <div className="border-r border-gray-200 p-3 text-gray-600">
                      Tiêu chí
                    </div>
                    <div className="p-3 text-gray-900">
                      {activeMobileUni.name_vi}
                    </div>
                  </div>
                  <div className="divide-y divide-gray-200 text-xs">
                    <div className="grid grid-cols-2">
                      <div className="border-r border-gray-200 bg-gray-50/50 p-3 font-medium text-gray-600">
                        Thành phố
                      </div>
                      <div className="p-3 text-gray-900">
                        {activeMobileUni.city}
                      </div>
                    </div>
                    <div className="grid grid-cols-2">
                      <div className="border-r border-gray-200 bg-gray-50/50 p-3 font-medium text-gray-600">
                        Học phí
                      </div>
                      <div className="p-3 font-semibold text-brand">
                        {formatKrw(
                          activeMobileUni.programs[0]?.tuition_per_term_krw
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2">
                      <div className="border-r border-gray-200 bg-gray-50/50 p-3 font-medium text-gray-600">
                        Ký túc xá
                      </div>
                      <div className="p-3 text-gray-900">
                        {activeMobileUni.campus_life.dormitory_available
                          ? "Có ký túc xá"
                          : "Đang cập nhật"}
                      </div>
                    </div>
                    <div className="grid grid-cols-2">
                      <div className="border-r border-gray-200 bg-gray-50/50 p-3 font-medium text-gray-600">
                        Tàu điện
                      </div>
                      <div className="p-3 text-gray-700">
                        {activeMobileUni.campus_life.nearest_subway}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </section>
    </div>
  );
}
