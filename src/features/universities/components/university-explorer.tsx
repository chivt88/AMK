"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, RotateCcw, ArrowRight, SlidersHorizontal } from "lucide-react";
import type { University } from "../types";
import { formatIntakeTerm, formatTuition } from "../utils";

function stripDiacritics(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

function getMinTopik(u: University, track: string): number {
  const progs = track === "all" ? u.programs : u.programs.filter((p) => p.track_code === track);
  const topiks = progs.map((p) => p.min_topik ?? 0);
  return topiks.length > 0 ? Math.min(...topiks) : 0;
}

function getMinTuition(u: University, track: string): number {
  const progs = track === "all" ? u.programs : u.programs.filter((p) => p.track_code === track);
  const fees = progs
    .map((p) => p.tuition_per_term_krw)
    .filter((v): v is number => typeof v === "number" && v > 0);
  return fees.length > 0 ? Math.min(...fees) : Number.MAX_SAFE_INTEGER;
}

function getNearestDeadline(u: University, track: string): string {
  const intakes = track === "all" ? u.intakes : u.intakes.filter((i) => i.track_code === track);
  const dates = intakes
    .map((i) => i.deadline_date)
    .filter((d): d is string => Boolean(d))
    .sort();
  return dates[0] ?? "9999-12-31";
}

function getNearestTermLabel(u: University, track: string): string {
  const intakes = track === "all" ? u.intakes : u.intakes.filter((i) => i.track_code === track);
  const sorted = [...intakes].sort((a, b) =>
    (a.deadline_date ?? "9999-12-31").localeCompare(b.deadline_date ?? "9999-12-31"),
  );
  return (sorted[0]?.intake_term ? formatIntakeTerm(sorted[0].intake_term) : null) ?? "Đang cập nhật";
}

const TRACK_SHORT_LABELS: Record<string, string> = {
  "D4-1": "Tiếng",
  "D-2": "Chuyên ngành",
  "D4-6": "Nghề",
};

function getTrackSummary(u: University, track: string): string {
  const progs = track === "all" ? u.programs : u.programs.filter((p) => p.track_code === track);
  const labels = Array.from(
    new Set(progs.map((p) => TRACK_SHORT_LABELS[p.track_code] ?? p.track_code)),
  );
  return labels.length > 0 ? labels.join(" / ") : "Đang cập nhật";
}

export function UniversityExplorer({
  universities,
  showQuickAssessment = true,
}: {
  universities: University[];
  showQuickAssessment?: boolean;
}) {
  const [schoolQuery, setSchoolQuery] = useState("");
  const [track, setTrack] = useState("all");
  const [major, setMajor] = useState("all");
  const [topik, setTopik] = useState("all");
  const [finance, setFinance] = useState("all");
  const [gpa, setGpa] = useState("0");
  const [tuition, setTuition] = useState("all");
  const [intakeTerm, setIntakeTerm] = useState("all");
  const [interviewReq, setInterviewReq] = useState("no");
  const [invoiceSpeed, setInvoiceSpeed] = useState("all");
  const [region, setRegion] = useState("all");
  const [dormitory, setDormitory] = useState("all");
  const [showList, setShowList] = useState(false);
  const [userCollapsed, setUserCollapsed] = useState(false);

  // Tự đánh giá nhanh 1 phút trên Home
  const [quickGpa, setQuickGpa] = useState("7.2");
  const [quickGap, setQuickGap] = useState("1");
  const [quickTopik, setQuickTopik] = useState("0");
  const [quickBudget, setQuickBudget] = useState("1000");

  const hasQuickChanged =
    quickGpa !== "7.2" ||
    quickGap !== "1" ||
    quickTopik !== "0" ||
    quickBudget !== "1000";

  const quickFitUniversities = useMemo(() => {
    const g = Math.min(10, Math.max(0, Number(quickGpa) || 0));
    const gap = Math.max(0, Number(quickGap) || 0);
    const tp = Number(quickTopik) || 0;
    const b = (Number(quickBudget) || 0) * 1_000_000;
    return universities.filter((u) =>
      u.programs.some((p) => {
        if (p.estimated_first_year_vnd === null) return false;
        const minGpa = p.min_gpa ?? 0;
        const maxGap = p.max_gap_years ?? 99;
        const minTopik = p.min_topik ?? 0;
        return g >= minGpa && gap <= maxGap && tp >= minTopik && b >= p.estimated_first_year_vnd;
      }),
    );
  }, [universities, quickGpa, quickGap, quickTopik, quickBudget]);

  // Lấy danh sách ngành & 3 kỳ nhập học gần nhất từ dữ liệu
  const allMajors = useMemo(() => {
    const set = new Set<string>();
    for (const u of universities) {
      for (const p of u.programs) {
        for (const m of p.majors_list ?? []) {
          if (m.trim()) set.add(m.trim());
        }
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, "vi"));
  }, [universities]);

  const nearestTerms = useMemo(() => {
    const set = new Set<string>();
    for (const u of universities) {
      for (const i of u.intakes) {
        if (i.intake_term) set.add(i.intake_term);
      }
    }
    return Array.from(set).sort().slice(0, 3);
  }, [universities]);

  const hasAnyFilter =
    schoolQuery.trim() !== "" ||
    track !== "all" ||
    major !== "all" ||
    topik !== "all" ||
    finance !== "all" ||
    gpa !== "0" ||
    tuition !== "all" ||
    intakeTerm !== "all" ||
    interviewReq !== "no" ||
    invoiceSpeed !== "all" ||
    region !== "all" ||
    dormitory !== "all";

  const filtered = useMemo(() => {
    const q = stripDiacritics(schoolQuery.trim());
    const reqTopik = Number(topik);
    const maxFinanceVnd = finance === "all" ? null : Number(finance) * 1_000_000;
    const minGpaVal = Number(gpa);
    const maxTuitionKrw = tuition === "all" ? null : Number(tuition);

    return universities
      .filter((u) => {
        if (q) {
          const hay = stripDiacritics(`${u.name_vi} ${u.name_ko} ${u.name_en} ${u.city} ${u.slug}`);
          if (!hay.includes(q)) return false;
        }

        const progs = track === "all" ? u.programs : u.programs.filter((p) => p.track_code === track);
        if (progs.length === 0) return false;

        if (major !== "all") {
          const hasMajor = progs.some((p) =>
            (p.majors_list ?? []).some((m) => m.trim() === major),
          );
          if (!hasMajor) return false;
        }

        if (topik !== "all") {
          if (reqTopik === 0) {
            const okNoTopik = progs.some((p) => (p.min_topik ?? 0) === 0);
            if (!okNoTopik) return false;
          } else if (reqTopik === 4) {
            const okTopik4 = progs.some((p) => (p.min_topik ?? 0) >= 4);
            if (!okTopik4) return false;
          } else {
            const okTopik = progs.some((p) => (p.min_topik ?? 0) <= reqTopik);
            if (!okTopik) return false;
          }
        }

        if (maxFinanceVnd !== null) {
          const okFinance = progs.some(
            (p) =>
              p.estimated_first_year_vnd === null ||
              p.estimated_first_year_vnd <= maxFinanceVnd,
          );
          if (!okFinance) return false;
        }

        if (minGpaVal > 0) {
          const okGpa = progs.some(
            (p) => p.min_gpa === null || p.min_gpa <= minGpaVal,
          );
          if (!okGpa) return false;
        }

        if (maxTuitionKrw !== null) {
          const okTuition = progs.some(
            (p) =>
              p.tuition_per_term_krw === null ||
              p.tuition_per_term_krw <= maxTuitionKrw,
          );
          if (!okTuition) return false;
        }

        if (intakeTerm !== "all") {
          const okTerm = u.intakes.some(
            (i) =>
              i.intake_term === intakeTerm &&
              (track === "all" || i.track_code === track),
          );
          if (!okTerm) return false;
        }

        if (region !== "all" && u.region !== region) {
          return false;
        }

        if (dormitory === "available" && u.campus_life.dormitory_available === false) {
          return false;
        }
        if (dormitory === "mandatory" && u.campus_life.dormitory_mandatory_first_term !== true) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const dA = getNearestDeadline(a, track);
        const dB = getNearestDeadline(b, track);
        if (dA !== dB) return dA.localeCompare(dB);

        const tA = getMinTopik(a, track);
        const tB = getMinTopik(b, track);
        if (tA !== tB) return tA - tB;

        return getMinTuition(a, track) - getMinTuition(b, track);
      });
  }, [universities, schoolQuery, track, major, topik, finance, gpa, tuition, intakeTerm, interviewReq, invoiceSpeed, region, dormitory]);

  const resetFilters = () => {
    setSchoolQuery("");
    setTrack("all");
    setMajor("all");
    setTopik("all");
    setFinance("all");
    setGpa("0");
    setTuition("all");
    setIntakeTerm("all");
    setInterviewReq("no");
    setInvoiceSpeed("all");
    setRegion("all");
    setDormitory("all");
    setShowList(false);
    setUserCollapsed(false);
  };

  const shouldDisplayRows = !userCollapsed && (hasAnyFilter || showList);

  return (
    <>
    <section id="tim-truong" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Tìm trường Hàn Quốc phù hợp
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            Bộ lọc trường theo tiêu chí cá nhân hóa
          </p>
        </div>

        {hasAnyFilter && (
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-700 hover:bg-gray-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại bộ lọc
          </button>
        )}
      </div>

      <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">

      {/* 8 Bộ lọc gọn gàng */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Trường
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              list="amk-school-list"
              value={schoolQuery}
              onChange={(e) => setSchoolQuery(e.target.value)}
              placeholder="Tất cả trường (gõ để gợi ý)"
              className="h-10 w-full rounded-lg border border-gray-300 bg-white pl-9 pr-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
            />
            <datalist id="amk-school-list">
              {universities.map((u) => (
                <option key={u.slug} value={u.name_vi} />
              ))}
            </datalist>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Hệ đào tạo
          </label>
          <select
            value={track}
            onChange={(e) => setTrack(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="D4-1">Hệ tiếng Hàn (D4-1)</option>
            <option value="D-2">Đại học / Sau ĐH (D-2)</option>
            <option value="D4-6">Đào tạo nghề (D4-6)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Ngành học
          </label>
          <select
            value={major}
            onChange={(e) => setMajor(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Tất cả (ALL)</option>
            {allMajors.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Trình độ TOPIK
          </label>
          <select
            value={topik}
            onChange={(e) => setTopik(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="0">Không cần TOPIK</option>
            <option value="2">TOPIK 2 trở xuống</option>
            <option value="3">TOPIK 3 trở xuống</option>
            <option value="4">TOPIK 4 trở lên</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Tổng chi phí năm đầu (ước tính)
          </label>
          <select
            value={finance}
            onChange={(e) => setFinance(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="260">Dưới 260 triệu VND</option>
            <option value="300">Dưới 300 triệu VND</option>
            <option value="350">Dưới 350 triệu VND</option>
            <option value="400">Dưới 400 triệu VND</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            GPA của bạn (Thang 10)
          </label>
          <select
            value={gpa}
            onChange={(e) => setGpa(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="0">Tất cả (ALL)</option>
            <option value="6.0">Từ 6.0 trở lên</option>
            <option value="6.5">Từ 6.5 trở lên</option>
            <option value="7.0">Từ 7.0 trở lên</option>
            <option value="7.5">Từ 7.5 trở lên</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Học phí / kỳ
          </label>
          <select
            value={tuition}
            onChange={(e) => setTuition(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="1400000">Dưới 1.400.000 KRW</option>
            <option value="1700000">Dưới 1.700.000 KRW</option>
            <option value="2000000">Dưới 2.000.000 KRW</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Kỳ nhập học gần nhất
          </label>
          <select
            value={intakeTerm}
            onChange={(e) => setIntakeTerm(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Kỳ gần nhất (Tất cả)</option>
            {nearestTerms.map((term) => (
              <option key={term} value={term}>
                {formatIntakeTerm(term)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Bắt buộc thi / phỏng vấn
          </label>
          <select
            value={interviewReq}
            onChange={(e) => setInterviewReq(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="no">Không (Mặc định)</option>
            <option value="yes">Có</option>
            <option value="all">Tất cả (ALL)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Tốc độ ra Invoice
          </label>
          <select
            value={invoiceSpeed}
            onChange={(e) => setInvoiceSpeed(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="1-3">Nhanh (1–3 ngày)</option>
            <option value="5-7">Trung bình (5–7 ngày)</option>
            <option value="7-14">Tiêu chuẩn (7–14 ngày)</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Khu vực
          </label>
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="seoul_metro">Seoul &amp; Vùng thủ đô</option>
            <option value="chungcheong">Miền Trung (Daejeon / Chungcheong)</option>
            <option value="gyeongsang">Miền Nam (Daegu / Busan)</option>
            <option value="jeolla">Jeolla (Gwangju / Jeonju)</option>
            <option value="gangwon">Gangwon</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Ký túc xá (KTX)
          </label>
          <select
            value={dormitory}
            onChange={(e) => setDormitory(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="available">Có KTX cho du học sinh</option>
            <option value="mandatory">Bắt buộc ở KTX kỳ đầu</option>
          </select>
        </div>
      </div>

      {/* Thanh kết quả realtime + nút Xem danh sách trường */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
        <p className="text-sm font-medium text-gray-800">
          Có <span className="text-base font-extrabold text-brand">{filtered.length}</span>{" "}
          trường thỏa mãn các tiêu chí
        </p>

        <button
          type="button"
          onClick={() => {
            if (shouldDisplayRows) {
              setUserCollapsed(true);
              setShowList(false);
            } else {
              setUserCollapsed(false);
              setShowList(true);
            }
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark"
        >
          {shouldDisplayRows ? "Thu gọn danh sách" : "Xem danh sách trường"}
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>

      {/* Danh sách rút gọn (mỗi trường 1 dòng) - chỉ hiện khi đã chọn lọc hoặc bấm nút */}
      {shouldDisplayRows && (
        <div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
          {filtered.length === 0 ? (
            <div className="p-6 text-center text-sm text-gray-500">
              Không có trường nào khớp với toàn bộ tiêu chí bạn chọn. Hãy thử nới lỏng điều kiện hoặc bấm &ldquo;Đặt lại bộ lọc&rdquo;.
            </div>
          ) : (
            <>
              <div className="hidden bg-gray-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-500 md:grid md:grid-cols-[minmax(180px,2fr)_100px_130px_100px_105px_145px_95px] md:items-center md:gap-3">
                <span>Trường</span>
                <span>Thành phố</span>
                <span>Hệ</span>
                <span>Kỳ</span>
                <span>TOPIK</span>
                <span>Học phí/kỳ</span>
                <span className="text-right">Chi tiết</span>
              </div>
              {filtered.map((u) => {
                const minFee = getMinTuition(u, track);
                const minTopikVal = getMinTopik(u, track);
                const termLabel = getNearestTermLabel(u, track);
                const trackSummary = getTrackSummary(u, track);

                return (
                  <div
                    key={u.slug}
                    className="flex flex-col gap-1.5 px-4 py-3 text-sm transition-colors hover:bg-gray-50 md:grid md:grid-cols-[minmax(180px,2fr)_100px_130px_100px_105px_145px_95px] md:items-center md:gap-3"
                  >
                    <span className="font-bold text-gray-900">{u.name_vi}</span>
                    <div>
                      <span className="inline-block rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                        {u.city}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-gray-700">{trackSummary}</span>
                    <span className="text-xs text-gray-500">{termLabel}</span>
                    <span className="text-xs text-gray-500">
                      {topik === "4"
                        ? "TOPIK 4+"
                        : minTopikVal === 0
                          ? "Không yêu cầu"
                          : `TOPIK ${minTopikVal}+`}
                    </span>
                    <span className="text-xs font-semibold text-gray-800">
                      {minFee === Number.MAX_SAFE_INTEGER
                        ? "Đang cập nhật"
                        : `${minFee.toLocaleString("vi-VN")} KRW`}
                    </span>
                    <Link
                      href={`/truong/${u.slug}`}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand hover:underline md:justify-end"
                    >
                      Xem chi tiết
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </>
          )}
        </div>
      )}
      </div>
    </section>

    {/* Tự đánh giá hồ sơ 1 phút (phiên bản gọn trên Home) */}
    {showQuickAssessment && (
    <section id="tu-danh-gia" className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Tự đánh giá hồ sơ trong 1 phút
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Công cụ miễn phí, không cần nhập số điện thoại. Nhập nhanh 4 thông số cơ bản để xem mức độ phù hợp.
        </p>
      </div>

      <div className="space-y-4 rounded-2xl border border-gray-200 bg-gray-900 p-5 text-white shadow-sm sm:p-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-300">
              GPA (Thang 10)
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              value={quickGpa}
              onChange={(e) => {
                const v = e.target.value;
                if (v === "") return setQuickGpa("");
                const n = Math.min(10, Math.max(0, Number(v)));
                setQuickGpa(String(n));
              }}
              className="h-10 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 text-sm text-white focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-300">
              Số năm trống
            </label>
            <input
              type="number"
              min="0"
              max="15"
              value={quickGap}
              onChange={(e) => setQuickGap(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 text-sm text-white focus:border-brand focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-300">
              Trình độ TOPIK
            </label>
            <select
              value={quickTopik}
              onChange={(e) => setQuickTopik(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 text-sm text-white focus:border-brand focus:outline-none"
            >
              <option value="0">Chưa có TOPIK (0)</option>
              <option value="1">TOPIK 1</option>
              <option value="2">TOPIK 2</option>
              <option value="3">TOPIK 3</option>
              <option value="4">TOPIK 4+</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-gray-300">
              Ngân sách năm đầu (Triệu VND)
            </label>
            <input
              type="number"
              min="50"
              step="10"
              value={quickBudget}
              onChange={(e) => setQuickBudget(e.target.value)}
              className="h-10 w-full rounded-lg border border-gray-700 bg-gray-800 px-3 text-sm text-white focus:border-brand focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-800 bg-gray-800/70 px-4 py-3">
          <div>
            <p className="text-sm text-gray-200">
              Có <span className="text-base font-extrabold text-brand-soft">{quickFitUniversities.length}</span> trường phù hợp ngay với hồ sơ của bạn
            </p>
            {quickFitUniversities.length === 0 && (
              <p className="mt-0.5 text-xs text-amber-300">
                Mức thấp nhất hiện khoảng 254 triệu VND, hãy thử tăng ngân sách.
              </p>
            )}
          </div>
          <Link
            href="/danh-gia-ho-so"
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
          >
            Xem chi tiết
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {hasQuickChanged && quickFitUniversities.length > 0 && (
          <div className="overflow-hidden rounded-xl border border-gray-800 bg-gray-800/40">
            <div className="hidden border-b border-gray-800 bg-gray-800/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-400 md:grid md:grid-cols-[minmax(180px,2fr)_100px_130px_100px_105px_145px_95px] md:items-center md:gap-3">
              <span>Trường</span>
              <span>Thành phố</span>
              <span>Hệ</span>
              <span>Kỳ</span>
              <span>TOPIK</span>
              <span>Học phí/kỳ</span>
              <span className="text-right">Chi tiết</span>
            </div>
            <div className="divide-y divide-gray-800">
              {quickFitUniversities.slice(0, 10).map((u) => {
                const minFee = getMinTuition(u, "all");
                const minTopikVal = getMinTopik(u, "all");
                const termLabel = getNearestTermLabel(u, "all");
                const trackSummary = getTrackSummary(u, "all");

                return (
                  <div
                    key={u.slug}
                    className="flex flex-col gap-1.5 px-4 py-3 text-sm transition-colors hover:bg-gray-800/60 md:grid md:grid-cols-[minmax(180px,2fr)_100px_130px_100px_105px_145px_95px] md:items-center md:gap-3"
                  >
                    <span className="font-bold text-white">{u.name_vi}</span>
                    <div>
                      <span className="inline-block rounded bg-gray-700 px-2 py-0.5 text-xs font-medium text-gray-200">
                        {u.city}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-gray-300">{trackSummary}</span>
                    <span className="text-xs text-gray-400">{termLabel}</span>
                    <span className="text-xs text-gray-400">
                      {minTopikVal === 0 ? "Không yêu cầu" : `TOPIK ${minTopikVal}+`}
                    </span>
                    <span className="text-xs font-semibold text-gray-200">
                      {minFee === Number.MAX_SAFE_INTEGER
                        ? "Đang cập nhật"
                        : `${minFee.toLocaleString("vi-VN")} KRW`}
                    </span>
                    <Link
                      href={`/truong/${u.slug}`}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand-soft hover:underline md:justify-end"
                    >
                      Xem chi tiết
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                );
              })}
            </div>
            {quickFitUniversities.length > 10 && (
              <div className="border-t border-gray-800 bg-gray-800/60 px-4 py-3 text-center">
                <Link
                  href="/danh-gia-ho-so"
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-600 bg-gray-800 px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-gray-700"
                >
                  Xem danh sách đầy đủ ({quickFitUniversities.length} trường)
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
    )}
    </>
  );
}
