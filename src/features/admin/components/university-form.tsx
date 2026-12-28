"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, Loader2, Save, Trash2 } from "lucide-react";
import { deleteUniversity, saveUniversity } from "../actions";
import { REGION_OPTIONS, TIER_OPTIONS, TRACK_OPTIONS } from "../options";
import type { AdminUniversity, Campus, Scholarship } from "../types";
import {
  AddButton,
  DateInput,
  ErrorList,
  Field,
  FieldGrid,
  ItemCard,
  LinesInput,
  NumberInput,
  Section,
  SelectInput,
  TextArea,
  TextInput,
  YesNoInput,
} from "./fields";
import { IntakeFields } from "./intake-fields";
import { ProgramFields } from "./program-fields";

const SECTIONS = [
  ["thong-tin", "Thông tin chung"],
  ["chuong-trinh", "Chương trình & ngành"],
  ["ky-nhap-hoc", "Kỳ nhập học"],
  ["hoc-bong", "Học bổng"],
  ["cuoc-song", "Cơ sở & KTX"],
  ["noi-bo", "Nội bộ AMK"],
] as const;

/** Hỏi lại khi rời trang mà chưa lưu, kể cả khi bấm link trong trang quản trị. */
function useLeaveWarning(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const onUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a[href]");
      if (!link || link.getAttribute("href")?.startsWith("#") || link.getAttribute("target") === "_blank") return;
      if (!window.confirm("Bạn chưa lưu thay đổi. Rời trang này và bỏ các thay đổi?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    };
    window.addEventListener("beforeunload", onUnload);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("beforeunload", onUnload);
      document.removeEventListener("click", onClick, true);
    };
  }, [active]);
}

export function UniversityForm({
  initial,
  majorNames,
  justCreated = false,
}: {
  initial: AdminUniversity;
  majorNames: string[];
  justCreated?: boolean;
}) {
  const router = useRouter();
  const majorListId = useId();
  const [draft, setDraft] = useState(initial);
  const [savedAt, setSavedAt] = useState(initial.updated_at);
  const [status, setStatus] = useState<"clean" | "dirty" | "saving" | "saved">(justCreated ? "saved" : "clean");
  const [errors, setErrors] = useState<string[]>([]);
  const topRef = useRef<HTMLDivElement>(null);
  const isNew = savedAt === null;
  const dirty = status === "dirty" || status === "saving";

  useLeaveWarning(dirty);

  const patch = (change: Partial<AdminUniversity>) => {
    setDraft((d) => ({ ...d, ...change }));
    setStatus("dirty");
  };
  const patchLife = (change: Partial<AdminUniversity["campus_life"]>) =>
    patch({ campus_life: { ...draft.campus_life, ...change } });
  const patchNotes = (change: Partial<AdminUniversity["b2b_partner_notes"]>) =>
    patch({ b2b_partner_notes: { ...draft.b2b_partner_notes, ...change } });
  const patchCampus = (index: number, change: Partial<Campus>) =>
    patch({ campuses: draft.campuses.map((c, i) => (i === index ? { ...c, ...change } : c)) });
  const patchScholarship = (index: number, change: Partial<Scholarship>) =>
    patch({ scholarships: draft.scholarships.map((s, i) => (i === index ? { ...s, ...change } : s)) });

  const showErrors = (list: string[]) => {
    setErrors(list);
    setStatus("dirty");
    topRef.current?.scrollIntoView({ block: "start" });
  };

  const save = async () => {
    setStatus("saving");
    setErrors([]);
    try {
      const result = await saveUniversity(draft, savedAt);
      if (!result.ok) return showErrors(result.errors);
      setSavedAt(result.updatedAt);
      setDraft((d) => ({ ...d, slug: result.slug }));
      setStatus("saved");
      if (isNew) router.replace(`/admin/truong/${result.slug}?moi=1`);
    } catch {
      showErrors(["Mất kết nối mạng hoặc máy chủ đang bận. Thay đổi của bạn vẫn còn trên màn hình, hãy bấm Lưu lại."]);
    }
  };

  const remove = async () => {
    const typed = window.prompt(
      `Xóa hẳn "${draft.name_vi}" cùng mọi chương trình, ngành, học bổng của trường. Không khôi phục được.\n\nGõ XOA để xác nhận:`,
    );
    if (typed?.trim().toUpperCase() !== "XOA") return;
    const result = await deleteUniversity(draft.slug);
    if (!result.ok) return showErrors([result.error]);
    setStatus("clean");
    router.push("/admin");
  };

  return (
    <div ref={topRef} className="space-y-5 pb-28">
      <datalist id={majorListId}>
        {majorNames.map((name) => (
          <option key={name} value={name} />
        ))}
      </datalist>

      <nav aria-label="Các phần của form" className="flex gap-2 overflow-x-auto pb-1">
        {SECTIONS.map(([id, label]) => (
          <a
            key={id}
            href={`#${id}`}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-gray-300 bg-white px-4 text-sm font-semibold text-gray-700 hover:border-brand hover:text-brand"
          >
            {label}
          </a>
        ))}
      </nav>

      <ErrorList title="Chưa lưu được, hãy sửa các chỗ sau:" errors={errors} />

      <Section id="thong-tin" title="Thông tin chung" description="Ô có dấu * là bắt buộc. Chưa có số liệu thì cứ để trống.">
        <FieldGrid>
          <Field label="Tên tiếng Việt" required>
            <TextInput value={draft.name_vi} onChange={(v) => patch({ name_vi: v })} placeholder="Đại học Hanyang" />
          </Field>
          <Field label="Tên tiếng Anh" required hint={isNew ? "Dùng để tạo địa chỉ trang của trường" : undefined}>
            <TextInput value={draft.name_en} onChange={(v) => patch({ name_en: v })} placeholder="Hanyang University" />
          </Field>
          <Field label="Tên tiếng Hàn">
            <TextInput value={draft.name_ko} onChange={(v) => patch({ name_ko: v })} placeholder="한양대학교" />
          </Field>
          <Field label="Thành phố" required>
            <TextInput value={draft.city} onChange={(v) => patch({ city: v })} placeholder="Seoul" />
          </Field>
          <Field label="Khu vực" required>
            <SelectInput value={draft.region} onChange={(v) => patch({ region: v })} options={REGION_OPTIONS} />
          </Field>
          <Field label="Diện visa">
            <SelectInput
              value={draft.visa_tier ?? ""}
              onChange={(v) => patch({ visa_tier: v || null })}
              options={TIER_OPTIONS}
              emptyLabel="Chưa rõ"
            />
          </Field>
          <Field label="Là đối tác của AMK?" hint='Chọn "Có" thì web hiện nhãn "Đối tác AMK"'>
            <SelectInput
              value={String(draft.is_direct_partner)}
              onChange={(v) => patch({ is_direct_partner: v === "true" })}
              options={{ true: "Có", false: "Không" }}
            />
          </Field>
          <Field label="Thứ tự hiển thị" hint="Số nhỏ hiện trước. Để 1000 thì nằm cuối danh sách">
            <NumberInput value={draft.sort_order} onChange={(v) => patch({ sort_order: v ?? 1000 })} />
          </Field>
          <Field label="Ngày kiểm tra số liệu" hint="Ngày bạn đối chiếu số liệu với nguồn">
            <DateInput value={draft.verified_at} onChange={(v) => patch({ verified_at: v ?? "" })} />
          </Field>
          <Field label="Website trường">
            <TextInput value={draft.website_url} onChange={(v) => patch({ website_url: v })} placeholder="https://" />
          </Field>
          <Field label="Trang tuyển sinh">
            <TextInput value={draft.admissions_url} onChange={(v) => patch({ admissions_url: v })} placeholder="https://" />
          </Field>
          <Field label="Nguồn số liệu (link)">
            <TextInput value={draft.source_url} onChange={(v) => patch({ source_url: v })} placeholder="https://" />
          </Field>
          <Field label="Giới thiệu ngắn" wide>
            <TextArea value={draft.summary_vi} onChange={(v) => patch({ summary_vi: v })} />
          </Field>
          <Field label="Hợp với học viên nào" hint="Mỗi dòng một ý" wide>
            <LinesInput value={draft.fit_for} onChange={(v) => patch({ fit_for: v })} />
          </Field>
          <Field label="Chưa hợp với học viên nào" hint="Mỗi dòng một ý" wide>
            <LinesInput value={draft.not_fit_for} onChange={(v) => patch({ not_fit_for: v })} />
          </Field>
        </FieldGrid>
      </Section>

      <Section
        id="chuong-trinh"
        title="Chương trình & ngành học"
        description="Trường cần ít nhất một chương trình thì mới hiện ra khi khách lọc tìm trường."
      >
        <ProgramFields
          programs={draft.programs}
          majorListId={majorListId}
          onChange={(programs) => patch({ programs })}
        />
      </Section>

      <Section id="ky-nhap-hoc" title="Kỳ nhập học" description="Bấm vào hệ đào tạo để thêm kỳ tiếp theo.">
        <IntakeFields intakes={draft.intakes} onChange={(intakes) => patch({ intakes })} />
      </Section>

      <Section id="hoc-bong" title="Học bổng">
        {draft.scholarships.map((s, i) => (
          <ItemCard
            key={i}
            title={s.title_vi || `Học bổng ${i + 1}`}
            removeLabel={`Xóa học bổng "${s.title_vi}"`}
            onRemove={() => patch({ scholarships: draft.scholarships.filter((_, k) => k !== i) })}
          >
            <FieldGrid>
              <Field label="Tên học bổng" required>
                <TextInput value={s.title_vi} onChange={(v) => patchScholarship(i, { title_vi: v })} />
              </Field>
              <Field label="Hệ đào tạo" required>
                <SelectInput
                  value={s.track_code}
                  onChange={(v) => patchScholarship(i, { track_code: v })}
                  options={TRACK_OPTIONS}
                />
              </Field>
              <Field label="TOPIK yêu cầu">
                <NumberInput value={s.required_topik} onChange={(v) => patchScholarship(i, { required_topik: v })} />
              </Field>
              <Field label="Mức học bổng">
                <TextInput
                  value={s.discount_text}
                  onChange={(v) => patchScholarship(i, { discount_text: v })}
                  placeholder="Giảm 50% học phí kỳ đầu"
                />
              </Field>
              <Field label="Hạn nộp">
                <DateInput value={s.deadline_date} onChange={(v) => patchScholarship(i, { deadline_date: v })} />
              </Field>
              <Field label="Nguồn (link)">
                <TextInput
                  value={s.source_url}
                  onChange={(v) => patchScholarship(i, { source_url: v })}
                  placeholder="https://"
                />
              </Field>
              <Field label="Điều kiện" wide>
                <TextArea rows={2} value={s.conditions} onChange={(v) => patchScholarship(i, { conditions: v })} />
              </Field>
            </FieldGrid>
          </ItemCard>
        ))}
        <AddButton
          onClick={() =>
            patch({
              scholarships: [
                ...draft.scholarships,
                {
                  title_vi: "",
                  track_code: "D-2",
                  required_topik: null,
                  discount_text: "",
                  conditions: "",
                  deadline_date: null,
                  source_url: "",
                },
              ],
            })
          }
        >
          Thêm học bổng
        </AddButton>
      </Section>

      <Section id="cuoc-song" title="Cơ sở, ký túc xá & sinh hoạt">
        <FieldGrid>
          <Field label="Có ký túc xá?">
            <YesNoInput
              value={draft.campus_life.dormitory_available}
              onChange={(v) => patchLife({ dormitory_available: v })}
            />
          </Field>
          <Field label="Bắt buộc ở KTX kỳ đầu?">
            <YesNoInput
              value={draft.campus_life.dormitory_mandatory_first_term}
              onChange={(v) => patchLife({ dormitory_mandatory_first_term: v })}
            />
          </Field>
          <Field label="Ga tàu điện gần nhất">
            <TextInput
              value={draft.campus_life.nearest_subway}
              onChange={(v) => patchLife({ nearest_subway: v })}
            />
          </Field>
          <Field label="Thuê trọ ngoài 1 tháng (KRW)">
            <NumberInput
              value={draft.campus_life.avg_off_campus_rent_krw_per_month}
              onChange={(v) => patchLife({ avg_off_campus_rent_krw_per_month: v })}
            />
          </Field>
          <Field label="Sinh hoạt phí 1 tháng (KRW)">
            <NumberInput
              value={draft.campus_life.avg_living_cost_krw_per_month}
              onChange={(v) => patchLife({ avg_living_cost_krw_per_month: v })}
            />
          </Field>
          <Field label="Làm thêm">
            <TextInput
              value={draft.campus_life.part_time_notes}
              onChange={(v) => patchLife({ part_time_notes: v })}
            />
          </Field>
        </FieldGrid>
        {draft.campuses.map((c, i) => (
          <ItemCard
            key={i}
            title={c.name || `Cơ sở ${i + 1}`}
            removeLabel={`Xóa cơ sở "${c.name}"`}
            onRemove={() => patch({ campuses: draft.campuses.filter((_, k) => k !== i) })}
          >
            <FieldGrid>
              <Field label="Tên cơ sở" required>
                <TextInput value={c.name} onChange={(v) => patchCampus(i, { name: v })} placeholder="Seoul Campus" />
              </Field>
              <Field label="Địa chỉ">
                <TextInput value={c.address} onChange={(v) => patchCampus(i, { address: v })} />
              </Field>
              <Field label="Khối ngành tại đây">
                <TextInput value={c.majors_note} onChange={(v) => patchCampus(i, { majors_note: v })} />
              </Field>
            </FieldGrid>
          </ItemCard>
        ))}
        <AddButton onClick={() => patch({ campuses: [...draft.campuses, { name: "", address: "", majors_note: "" }] })}>
          Thêm cơ sở
        </AddButton>
      </Section>

      <Section id="noi-bo" title="Nội bộ AMK" description="Khách không xem được phần này.">
        <FieldGrid>
          <Field label="Trường nhận hồ sơ qua trung tâm?">
            <YesNoInput
              value={draft.b2b_partner_notes.accepts_agency_referrals}
              onChange={(v) => patchNotes({ accepts_agency_referrals: v })}
            />
          </Field>
          <Field label="Kênh liên hệ với trường">
            <TextInput
              value={draft.b2b_partner_notes.preferred_contact_channel}
              onChange={(v) => patchNotes({ preferred_contact_channel: v })}
            />
          </Field>
          <Field label="Mức độ xét hồ sơ">
            <TextInput
              value={draft.b2b_partner_notes.document_screening_level}
              onChange={(v) => patchNotes({ document_screening_level: v })}
            />
          </Field>
        </FieldGrid>
        {!isNew && (
          <button
            type="button"
            onClick={remove}
            className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-red-300 px-4 text-sm font-semibold text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
            Xóa trường này
          </button>
        )}
      </Section>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <p aria-live="polite" className="flex items-center gap-2 text-sm font-semibold">
            {status === "saved" && (
              <span className="flex items-center gap-1.5 text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Đã lưu, web đã cập nhật
              </span>
            )}
            {status === "dirty" && <span className="text-amber-700">Có thay đổi chưa lưu</span>}
            {status === "saving" && <span className="text-gray-600">Đang lưu…</span>}
          </p>
          <div className="flex items-center gap-2">
            {!isNew && (
              <a
                href={`/truong/${draft.slug}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-700 hover:border-brand hover:text-brand"
              >
                <ExternalLink className="h-4 w-4" />
                Xem trên web
              </a>
            )}
            <button
              type="button"
              onClick={save}
              disabled={!dirty || status === "saving"}
              className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-6 text-sm font-bold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {status === "saving" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              {isNew ? "Thêm trường" : "Lưu"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
