"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, RotateCcw, ArrowRight } from "lucide-react";
import type { Intake, Program, University } from "../types";
import { firstYearTuitionVnd, formatIntakeTerm, isIsoDate, nearestIntake, vietnamToday } from "../utils";

function stripDiacritics(str: string): string {
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();
}

function getMinTopik(programs: Program[]): number | null {
  const topiks = programs.map((p) => p.min_topik).filter((v): v is number => v != null);
  return topiks.length > 0 ? Math.min(...topiks) : null;
}

function getTopikLabel(programs: Program[]): string {
  const min = getMinTopik(programs);
  if (min === null) return "Đang cập nhật";
  return min === 0 ? "Không yêu cầu" : `TOPIK ${min}+`;
}

function getMinTuition(programs: Program[]): number {
  const fees = programs
    .map((p) => p.tuition_per_term_krw)
    .filter((v): v is number => typeof v === "number" && v > 0);
  return fees.length > 0 ? Math.min(...fees) : Number.MAX_SAFE_INTEGER;
}

function getNearestDeadline(intakes: Intake[], today: string): string {
  return nearestIntake(intakes, today)?.deadline_date ?? "9999-12-31";
}

function getNearestTermLabel(intakes: Intake[], today: string): string {
  const open = nearestIntake(intakes, today);
  if (open) return formatIntakeTerm(open.intake_term) ?? "Đang cập nhật";
  return intakes.some((i) => isIsoDate(i.deadline_date)) ? "Đã hết hạn nộp" : "Đang cập nhật";
}

const DEFAULT_TOPIK = "3";

type Preset = { topik?: string; intake?: string; lang?: string };

const PRESETS: { label: string; href: string; preset: Preset }[] = [
  { label: "Không TOPIK", href: "/tim-truong?topik=0", preset: { topik: "0" } },
  { label: "Còn nhận hồ sơ kỳ gần nhất", href: "/tim-truong?intake=nearest", preset: { intake: "nearest" } },
  { label: "Học bằng tiếng Anh", href: "/tim-truong?lang=en", preset: { lang: "en" } },
];

const TRACK_SHORT_LABELS: Record<string, string> = {
  "D4-1": "Tiếng",
  "D-2": "Chuyên ngành",
  "D4-6": "Nghề",
};

function getTrackSummary(programs: Program[]): string {
  const labels = Array.from(new Set(programs.map((p) => TRACK_SHORT_LABELS[p.track_code] ?? p.track_code)));
  return labels.length > 0 ? labels.join(" / ") : "Đang cập nhật";
}

export function UniversityExplorer({
  universities,
  showQuickAssessment = true,
  defaultShowList = false,
  initialTopik = DEFAULT_TOPIK,
  initialIntakeTerm = "all",
  initialLanguage = "all",
}: {
  universities: University[];
  showQuickAssessment?: boolean;
  defaultShowList?: boolean;
  initialTopik?: string;
  initialIntakeTerm?: string;
  initialLanguage?: string;
}) {
  const [today] = useState(() => vietnamToday());
  const [schoolQuery, setSchoolQuery] = useState("");
  const [track, setTrack] = useState("all");
  const [major, setMajor] = useState("all");
  const [topik, setTopik] = useState(initialTopik);
  const [topikChosen, setTopikChosen] = useState(false);
  const [gpa, setGpa] = useState("0");
  const [tuition, setTuition] = useState("all");
  const [intakeTerm, setIntakeTerm] = useState(initialIntakeTerm);
  const [language, setLanguage] = useState(initialLanguage);
  const [region, setRegion] = useState("all");
  const [dormitory, setDormitory] = useState("all");
  const [showList, setShowList] = useState(defaultShowList);
  const [userCollapsed, setUserCollapsed] = useState(false);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>([]);

  const toggleSelectSchool = (slug: string) => {
    setSelectedSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((s) => s !== slug);
      if (prev.length >= 4) return prev;
      return [...prev, slug];
    });
  };

  // Tự đánh giá nhanh 1 phút trên Home
  const [quickGpa, setQuickGpa] = useState("7.2");
  const [quickGap, setQuickGap] = useState("1");
  const [quickTopik, setQuickTopik] = useState("0");
  const [quickBudget, setQuickBudget] = useState("300");

  const hasQuickChanged =
    quickGpa !== "7.2" ||
    quickGap !== "1" ||
    quickTopik !== "0" ||
    quickBudget !== "300";

  const quickFitUniversities = useMemo(() => {
    const g = Math.min(10, Math.max(0, Number(quickGpa) || 0));
    const gap = Math.max(0, Number(quickGap) || 0);
    const tp = Number(quickTopik) || 0;
    const b = (Number(quickBudget) || 0) * 1_000_000;
    return universities.filter((u) =>
      u.programs.some((p) => {
        const tuition = firstYearTuitionVnd(p);
        if (tuition === null) return false;
        const minGpa = p.min_gpa ?? 0;
        const maxGap = p.max_gap_years ?? 99;
        const minTopik = p.min_topik ?? 0;
        return g >= minGpa && gap <= maxGap && tp >= minTopik && b >= tuition;
      }),
    );
  }, [universities, quickGpa, quickGap, quickTopik, quickBudget]);

  // Lấy danh sách ngành & 3 kỳ nhập học gần nhất từ dữ liệu
  const allMajors = useMemo(() => {
    const set = new Set<string>();
    for (const u of universities) {
      for (const p of u.programs) {
        for (const m of p.majors) set.add(m.name_vi);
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

  // Kỳ sớm nhất vẫn còn ít nhất một trường chưa hết hạn nộp
  const nearestOpenTerm = useMemo(
    () =>
      universities
        .flatMap((u) => u.intakes)
        .filter((i) => i.is_open !== false && isIsoDate(i.deadline_date) && i.deadline_date >= today)
        .map((i) => i.intake_term)
        .sort()[0],
    [universities, today],
  );

  const lowestTuitionM = Math.ceil(
    Math.min(...universities.flatMap((u) => u.programs.map((p) => firstYearTuitionVnd(p) ?? Infinity))) / 1_000_000,
  );

  const hasAnyFilter =
    schoolQuery.trim() !== "" ||
    track !== "all" ||
    major !== "all" ||
    topik !== DEFAULT_TOPIK ||
    gpa !== "0" ||
    tuition !== "all" ||
    intakeTerm !== "all" ||
    language !== "all" ||
    region !== "all" ||
    dormitory !== "all";

  const filtered = useMemo(() => {
    const q = stripDiacritics(schoolQuery.trim());
    const reqTopik = Number(topik);
    const minGpaVal = Number(gpa);

    const matchesTopik = (minTopik: number | null) => {
      if (topik === "all") return true;
      if (reqTopik === 0) return minTopik === 0;
      return (minTopik ?? 0) >= reqTopik;
    };

    const matchesTuition = (fee: number | null) => {
      if (tuition === "all") return true;
      if (tuition === "over-1700000") return (fee ?? 0) > 1_700_000;
      return (fee ?? 0) <= Number(tuition);
    };

    // Một chương trình phải đạt TẤT CẢ tiêu chí, không ghép tiêu chí của hai chương trình khác nhau
    const matchesProgram = (u: University, p: Program) => {
      if (track !== "all" && p.track_code !== track) return false;
      if (!matchesTopik(p.min_topik)) return false;
      if (minGpaVal > 0 && (p.min_gpa ?? 0) > minGpaVal) return false;
      if (!matchesTuition(p.tuition_per_term_krw)) return false;

      const lang = language === "ko" || language === "en" ? language : null;
      if (lang && !p.teaching_languages.includes(lang)) return false;
      if (major !== "all") {
        const found = p.majors.find((m) => m.name_vi === major);
        // languages = null: chưa rõ, vẫn giữ trường lại để khách hỏi thêm
        if (!found || (lang && found.languages && !found.languages.includes(lang))) return false;
      }
      return true;
    };

    const matchesIntake = (i: Intake) => {
      if (intakeTerm === "all") return true;
      if (intakeTerm !== "nearest") return i.intake_term === intakeTerm;
      return (
        i.intake_term === nearestOpenTerm &&
        i.is_open !== false &&
        isIsoDate(i.deadline_date) &&
        i.deadline_date >= today
      );
    };

    const matchesSchool = (u: University) => {
      if (q) {
        const hay = stripDiacritics(`${u.name_vi} ${u.name_ko} ${u.name_en} ${u.city} ${u.slug}`);
        if (!hay.includes(q)) return false;
      }
      if (region !== "all" && u.region !== region) return false;
      if (dormitory === "available" && u.campus_life.dormitory_available === false) return false;
      if (dormitory === "mandatory" && u.campus_life.dormitory_mandatory_first_term !== true) return false;
      return true;
    };

    return universities
      .filter(matchesSchool)
      .map((u) => {
        const intakes = u.intakes.filter(matchesIntake);
        const programs = u.programs.filter(
          (p) =>
            matchesProgram(u, p) &&
            (intakeTerm === "all" || intakes.some((i) => i.track_code === p.track_code)),
        );
        return {
          u,
          programs,
          intakes: intakes.filter((i) => programs.some((p) => p.track_code === i.track_code)),
        };
      })
      .filter(({ programs }) => programs.length > 0)
      .sort((a, b) => {
        return (
          getNearestDeadline(a.intakes, today).localeCompare(getNearestDeadline(b.intakes, today)) ||
          (getMinTopik(a.programs) ?? 9) - (getMinTopik(b.programs) ?? 9) ||
          getMinTuition(a.programs) - getMinTuition(b.programs)
        );
      });
  }, [universities, schoolQuery, track, major, topik, gpa, tuition, intakeTerm, language, region, dormitory, today, nearestOpenTerm]);

  const resetFilters = () => {
    setSchoolQuery("");
    setTrack("all");
    setMajor("all");
    setTopik(DEFAULT_TOPIK);
    setTopikChosen(false);
    setGpa("0");
    setTuition("all");
    setIntakeTerm("all");
    setLanguage("all");
    setRegion("all");
    setDormitory("all");
    setShowList(defaultShowList);
    setUserCollapsed(false);
  };

  // Hệ tiếng và mức học phí thấp đều thuộc chương trình không cần TOPIK: nếu khách chưa tự chọn TOPIK
  // thì bỏ mức mặc định, tránh ra 0 trường mà khách không hiểu vì sao
  const relaxDefaultTopik = () => {
    if (!topikChosen && topik === DEFAULT_TOPIK) setTopik("all");
  };

  // Nút lọc nhanh "kỳ gần nhất" không có lựa chọn riêng trong ô chọn, nên ô hiện kỳ tương ứng
  const intakeSelectValue = intakeTerm === "nearest" ? (nearestOpenTerm ?? "all") : intakeTerm;

  // Cần cả onClick lẫn href: bấm lại nút khi URL không đổi vẫn phải đặt lại bộ lọc
  const applyPreset = (preset: Preset) => {
    resetFilters();
    setTopik(preset.topik ?? "all");
    setIntakeTerm(preset.intake ?? "all");
    setLanguage(preset.lang ?? "all");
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
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-gray-500">Tìm nhanh theo tiêu chí:</span>
            {PRESETS.map(({ label, href, preset }) => (
              <Link
                key={href}
                href={href}
                onClick={() => applyPreset(preset)}
                className="inline-flex min-h-[44px] items-center rounded-full border border-brand/30 bg-brand/5 px-4 text-xs font-semibold text-brand transition-colors hover:bg-brand hover:text-white lg:min-h-9"
              >
                {label}
              </Link>
            ))}
          </div>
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

      {/* Bộ lọc */}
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
            onChange={(e) => {
              setTrack(e.target.value);
              if (e.target.value === "D4-1") relaxDefaultTopik();
            }}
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
            onChange={(e) => {
              setTopik(e.target.value);
              setTopikChosen(true);
            }}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="0">Không yêu cầu</option>
            <option value="3">TOPIK 3 trở lên</option>
            <option value="4">TOPIK 4 trở lên</option>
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
            onChange={(e) => {
              setTuition(e.target.value);
              if (e.target.value === "1400000" || e.target.value === "1700000") relaxDefaultTopik();
            }}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="1400000">Dưới 1.400.000 KRW</option>
            <option value="1700000">Dưới 1.700.000 KRW</option>
            <option value="over-1700000">Trên 1.700.000 KRW</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-gray-700">
            Kỳ nhập học gần nhất
          </label>
          <select
            value={intakeSelectValue}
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
            Ngôn ngữ giảng dạy
          </label>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="h-10 w-full rounded-lg border border-gray-300 bg-white px-3 text-sm text-gray-900 focus:border-brand focus:outline-none"
          >
            <option value="all">Tất cả (ALL)</option>
            <option value="ko">Có chương trình tiếng Hàn</option>
            <option value="en">Có ngành dạy bằng tiếng Anh</option>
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

        <div className="flex flex-wrap items-center gap-2">
          {selectedSlugs.length >= 2 ? (
            <Link
              href={`/so-sanh?schools=${selectedSlugs.join(",")}`}
              className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-4 py-2 text-sm font-bold text-white shadow-sm transition-colors hover:bg-gray-800"
            >
              So sánh các trường ({selectedSlugs.length})
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <button
              type="button"
              disabled
              title="Hãy tick chọn từ 2–4 trường để xem thông tin so sánh"
              className="inline-flex cursor-not-allowed items-center gap-2 rounded-lg border border-gray-300 bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-400"
            >
              So sánh các trường ({selectedSlugs.length}/4)
            </button>
          )}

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
              <div className="hidden bg-gray-50 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-500 lg:grid lg:grid-cols-[40px_minmax(140px,2fr)_90px_minmax(90px,1fr)_85px_90px_110px_100px] lg:items-center lg:gap-3">
                <span>Chọn</span>
                <span>Trường</span>
                <span>Thành phố</span>
                <span>Hệ</span>
                <span>Kỳ</span>
                <span>TOPIK</span>
                <span>Học phí/kỳ</span>
                <span className="text-right">Chi tiết</span>
              </div>
              {filtered.map(({ u, programs, intakes }) => {
                const minFee = getMinTuition(programs);
                const termLabel = getNearestTermLabel(intakes, today);
                const trackSummary = getTrackSummary(programs);
                const englishMajors = programs.flatMap((p) =>
                  p.majors.filter((m) => m.languages?.includes("en")).map((m) => m.name_vi),
                );
                const isChecked = selectedSlugs.includes(u.slug);

                return (
                  <div
                    key={u.slug}
                    className="flex flex-col gap-1.5 px-4 py-3 text-sm transition-colors hover:bg-gray-50 lg:grid lg:grid-cols-[40px_minmax(140px,2fr)_90px_minmax(90px,1fr)_85px_90px_110px_100px] lg:items-center lg:gap-3"
                  >
                    <div className="flex items-center">
                      <input
                        type="checkbox"
                        checked={isChecked}
                        disabled={!isChecked && selectedSlugs.length >= 4}
                        onChange={() => toggleSelectSchool(u.slug)}
                        aria-label={`Chọn so sánh ${u.name_vi}`}
                        className="h-4 w-4 rounded border-gray-300 text-brand focus:ring-brand"
                      />
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-gray-900">{u.name_vi}</span>
                      {u.is_direct_partner && (
                        <span className="inline-flex items-center rounded-full border border-brand/30 bg-brand/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand">
                          Đối tác AMK
                        </span>
                      )}
                      {language === "en" && (
                        <span className="w-full text-xs text-gray-500">
                          Ngành dạy tiếng Anh: {englishMajors.join(", ") || "có một số ngành, đang xác nhận"}
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="inline-block rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                        {u.city}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-gray-700">{trackSummary}</span>
                    <span className="text-xs text-gray-500">{termLabel}</span>
                    <span className="text-xs text-gray-500">
                      {/* TOPIK là điều kiện của lớp tiếng Hàn, không áp cho lớp tiếng Anh */}
                      {language === "en" ? "Hỏi AMK" : getTopikLabel(programs)}
                    </span>
                    <span className="text-xs font-semibold text-gray-800">
                      {minFee === Number.MAX_SAFE_INTEGER
                        ? "Đang cập nhật"
                        : `${minFee.toLocaleString("vi-VN")} KRW`}
                    </span>
                    <Link
                      href={`/truong/${u.slug}`}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand hover:underline lg:justify-end"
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
              Học phí năm đầu (Triệu VND)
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
                Hãy kiểm tra lại GPA, số năm trống và học phí. Mức học phí thấp nhất hiện khoảng {lowestTuitionM} triệu VND.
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
            <div className="hidden border-b border-gray-800 bg-gray-800/80 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-400 lg:grid lg:grid-cols-[minmax(140px,2fr)_90px_minmax(90px,1fr)_85px_90px_110px_100px] lg:items-center lg:gap-3">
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
                const minFee = getMinTuition(u.programs);
                const termLabel = getNearestTermLabel(u.intakes, today);
                const trackSummary = getTrackSummary(u.programs);

                return (
                  <div
                    key={u.slug}
                    className="flex flex-col gap-1.5 px-4 py-3 text-sm transition-colors hover:bg-gray-800/60 lg:grid lg:grid-cols-[minmax(140px,2fr)_90px_minmax(90px,1fr)_85px_90px_110px_100px] lg:items-center lg:gap-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-white">{u.name_vi}</span>
                      {u.is_direct_partner && (
                        <span className="inline-flex items-center rounded-full border border-brand-soft/40 bg-brand/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand-soft">
                          Đối tác AMK
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="inline-block rounded bg-gray-700 px-2 py-0.5 text-xs font-medium text-gray-200">
                        {u.city}
                      </span>
                    </div>
                    <span className="text-xs font-medium text-gray-300">{trackSummary}</span>
                    <span className="text-xs text-gray-400">{termLabel}</span>
                    <span className="text-xs text-gray-400">
                      {getTopikLabel(u.programs)}
                    </span>
                    <span className="text-xs font-semibold text-gray-200">
                      {minFee === Number.MAX_SAFE_INTEGER
                        ? "Đang cập nhật"
                        : `${minFee.toLocaleString("vi-VN")} KRW`}
                    </span>
                    <Link
                      href={`/truong/${u.slug}`}
                      className="inline-flex shrink-0 items-center gap-1 text-xs font-bold text-brand-soft hover:underline lg:justify-end"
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
