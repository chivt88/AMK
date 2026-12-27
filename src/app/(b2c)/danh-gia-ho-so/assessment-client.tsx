"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { CheckCircle2, AlertCircle, HelpCircle } from "lucide-react";
import type { University } from "@/features/universities/types";
import { evaluateUniversity, firstYearTuitionVnd } from "@/features/universities/utils";

export function DetailedAssessmentClient({ universities }: { universities: University[] }) {
  const [gpa, setGpa] = useState("7.2");
  const [gapYears, setGapYears] = useState("1");
  const [topik, setTopik] = useState("0");
  const [tuition, setTuition] = useState("300");
  const [track, setTrack] = useState("all");
  const [region, setRegion] = useState("all");

  const results = useMemo(() => {
    const gpaNum = Math.min(10, Math.max(0, Number(gpa) || 0));
    const gapNum = Math.max(0, Number(gapYears) || 0);
    const topikNum = Number(topik) || 0;
    const tuitionM = Number(tuition) || 0;

    return universities
      .filter((u) => region === "all" || u.region === region)
      .map((u) => {
        const programs =
          track === "all" ? u.programs : u.programs.filter((p) => p.track_code === track);
        const r = evaluateUniversity(
          { ...u, programs },
          { gpa: gpaNum, gapYears: gapNum, topik: topikNum, tuitionM },
        );
        const noData = !r.program || r.missing.length > 0;
        return {
          uni: u,
          noData,
          fit: !noData && r.unmet.length === 0,
          issues: r.unmet,
          tuitionVnd: r.program && firstYearTuitionVnd(r.program),
        };
      });
  }, [universities, gpa, gapYears, topik, tuition, track, region]);

  const lowestTuitionM = Math.ceil(
    Math.min(...universities.flatMap((u) => u.programs.map((p) => firstYearTuitionVnd(p) ?? Infinity))) / 1_000_000,
  );

  const fitList = results.filter((r) => r.fit);
  const nearList = results.filter((r) => !r.fit && !r.noData);
  const noDataList = results.filter((r) => r.noData);

  return (
    <section className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">GPA (Thang 10)</label>
          <input
            type="number"
            step="0.1"
            min="0"
            max="10"
            value={gpa}
            onChange={(e) => {
              const v = e.target.value;
              if (v === "") return setGpa("");
              setGpa(String(Math.min(10, Math.max(0, Number(v)))));
            }}
            className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">Số năm trống sau tốt nghiệp</label>
          <input
            type="number"
            min="0"
            max="15"
            value={gapYears}
            onChange={(e) => setGapYears(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">Trình độ TOPIK hiện tại</label>
          <select
            value={topik}
            onChange={(e) => setTopik(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm"
          >
            <option value="0">Chưa có TOPIK (0)</option>
            <option value="1">TOPIK 1</option>
            <option value="2">TOPIK 2</option>
            <option value="3">TOPIK 3</option>
            <option value="4">TOPIK 4+</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">Học phí năm đầu (Triệu VND)</label>
          <input
            type="number"
            min="50"
            step="10"
            value={tuition}
            onChange={(e) => setTuition(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 px-3 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">Hệ đào tạo mong muốn</label>
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="D4-1">Hệ tiếng Hàn (D4-1)</option>
            <option value="D-2">Đại học / Sau ĐH (D-2)</option>
            <option value="D4-6">Đào tạo nghề (D4-6)</option>
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">Khu vực ưu tiên</label>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="seoul_metro">Seoul &amp; Vùng thủ đô</option>
            <option value="chungcheong">Miền Trung</option>
            <option value="gyeongsang">Miền Nam</option>
            <option value="jeolla">Jeolla (Gwangju / Jeonju)</option>
            <option value="gangwon">Gangwon</option>
          </select>
        </div>
      </div>

      <div className="grid gap-6 pt-2 lg:grid-cols-2">
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/50 p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-emerald-900">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            Đủ điều kiện ngay ({fitList.length} trường)
          </h2>
          {fitList.length === 0 ? (
            <p className="text-xs text-gray-600">
              Mức học phí thấp nhất hiện khoảng {lowestTuitionM} triệu VND/năm. Hãy kiểm tra lại các thông số hoặc xem danh sách cần bổ sung bên cạnh.
            </p>
          ) : (
            <ul className="divide-y divide-emerald-200/60 text-sm">
              {fitList.map(({ uni, tuitionVnd }) => (
                <li key={uni.slug} className="flex items-center justify-between gap-2 py-2.5">
                  <div>
                    <div className="font-bold text-gray-900">{uni.name_vi}</div>
                    <div className="text-xs text-gray-600">
                      {uni.city} ·{" "}
                      {tuitionVnd !== null
                        ? `Học phí năm đầu ~${Math.round(tuitionVnd / 1_000_000)} triệu VND (chưa gồm sinh hoạt phí)`
                        : "Học phí đang cập nhật"}
                    </div>
                  </div>
                  <Link href={`/truong/${uni.slug}`} className="shrink-0 text-xs font-bold text-brand hover:underline">
                    Xem chi tiết →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-3 rounded-xl border border-amber-200 bg-amber-50/50 p-5">
          <h2 className="flex items-center gap-2 text-base font-bold text-amber-900">
            <AlertCircle className="h-5 w-5 text-amber-600" />
            Cần bổ sung thêm ({nearList.length} trường)
          </h2>
          {nearList.length === 0 ? (
            <p className="text-xs text-gray-600">Không có trường nào trong nhóm này.</p>
          ) : (
            <ul className="divide-y divide-amber-200/60 text-sm">
              {nearList.map(({ uni, issues }) => (
                <li key={uni.slug} className="flex items-start justify-between gap-2 py-2.5">
                  <div>
                    <div className="font-bold text-gray-900">{uni.name_vi}</div>
                    <div className="text-xs text-amber-800">{issues.join(" · ")}</div>
                  </div>
                  <Link href={`/truong/${uni.slug}`} className="shrink-0 text-xs font-bold text-brand hover:underline">
                    Xem chi tiết →
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {noDataList.length > 0 && (
        <div className="space-y-2 rounded-xl border border-gray-200 bg-gray-50 p-5">
          <h2 className="flex items-center gap-2 text-sm font-bold text-gray-800">
            <HelpCircle className="h-4 w-4 text-gray-500" />
            Chưa đủ dữ liệu để đánh giá ({noDataList.length} trường đối tác)
          </h2>
          <p className="text-xs text-gray-600">
            Các trường này đang được AMK cập nhật số liệu học phí &amp; điều kiện đầu vào chi tiết:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            {noDataList.map(({ uni }) => (
              <Link
                key={uni.slug}
                href={`/truong/${uni.slug}`}
                className="rounded-lg border border-gray-200 bg-white px-2.5 py-1 text-xs font-medium text-gray-700 hover:border-brand hover:text-brand"
              >
                {uni.name_vi}
              </Link>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
