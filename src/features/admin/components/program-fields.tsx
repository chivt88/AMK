"use client";

import { VND_PER_KRW } from "@/features/universities/utils";
import { newProgram } from "../draft";
import { joinLanguages, LANGUAGE_OPTIONS, splitLanguages, TERMS_PER_YEAR, TRACK_OPTIONS } from "../options";
import type { Program } from "../types";
import { AddButton, Field, FieldGrid, ItemCard, NumberInput, SelectInput, TextInput } from "./fields";
import { Trash2 } from "lucide-react";

const TOPIK_OPTIONS = {
  "0": "Không yêu cầu",
  "1": "TOPIK 1",
  "2": "TOPIK 2",
  "3": "TOPIK 3",
  "4": "TOPIK 4",
  "5": "TOPIK 5",
  "6": "TOPIK 6",
};

const toMillions = (krw: number | null) =>
  krw ? `≈ ${Math.round((krw * VND_PER_KRW) / 1_000_000).toLocaleString("vi-VN")} triệu VND` : undefined;

function MajorRows({
  program,
  majorListId,
  onChange,
}: {
  program: Program;
  majorListId: string;
  onChange: (patch: Partial<Program>) => void;
}) {
  const { majors } = program;
  const patch = (index: number, change: Partial<Program["majors"][number]>) =>
    onChange({ majors: majors.map((m, i) => (i === index ? { ...m, ...change } : m)) });

  return (
    <div className="space-y-3 rounded-lg border border-gray-200 bg-white p-3">
      <div>
        <h4 className="text-sm font-bold text-gray-900">Ngành học ({majors.length})</h4>
        <p className="text-xs text-gray-500">Gõ vài chữ để chọn ngành đã có, hoặc gõ tên ngành mới.</p>
      </div>
      {majors.map((major, i) => (
        <div
          key={i}
          className="grid items-end gap-2 border-t border-gray-100 pt-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_110px_44px]"
        >
          <Field label="Tên ngành">
            <TextInput value={major.name_vi} onChange={(v) => patch(i, { name_vi: v })} list={majorListId} />
          </Field>
          <Field label="Dạy bằng">
            <SelectInput
              value={joinLanguages(major.languages)}
              onChange={(v) => patch(i, { languages: splitLanguages(v) })}
              options={LANGUAGE_OPTIONS}
              emptyLabel="Chưa rõ"
            />
          </Field>
          <Field label="IELTS từ">
            <NumberInput decimal value={major.min_ielts ?? null} onChange={(v) => patch(i, { min_ielts: v })} />
          </Field>
          <button
            type="button"
            aria-label={`Xóa ngành ${major.name_vi || i + 1}`}
            onClick={() => onChange({ majors: majors.filter((_, k) => k !== i) })}
            className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-500 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <AddButton onClick={() => onChange({ majors: [...majors, { name_vi: "", languages: ["ko"], min_ielts: null }] })}>
        Thêm ngành
      </AddButton>
    </div>
  );
}

export function ProgramFields({
  programs,
  majorListId,
  onChange,
}: {
  programs: Program[];
  majorListId: string;
  onChange: (programs: Program[]) => void;
}) {
  const patch = (index: number, change: Partial<Program>) =>
    onChange(programs.map((p, i) => (i === index ? { ...p, ...change } : p)));

  // Học phí năm tự tính theo số kỳ, trừ khi admin đã nhập một số khác
  const setTermFee = (index: number, fee: number | null) => {
    const p = programs[index];
    const terms = TERMS_PER_YEAR[p.track_code] ?? 2;
    const isAuto = p.tuition_per_year_krw === null || p.tuition_per_year_krw === (p.tuition_per_term_krw ?? 0) * terms;
    patch(index, {
      tuition_per_term_krw: fee,
      ...(isAuto && { tuition_per_year_krw: fee === null ? null : fee * terms }),
    });
  };

  return (
    <>
      {programs.map((p, i) => (
        <ItemCard
          key={p.code}
          title={`Chương trình ${i + 1}: ${p.name_vi || "chưa đặt tên"}`}
          removeLabel={`Xóa chương trình "${p.name_vi}" và các ngành của nó`}
          onRemove={() => onChange(programs.filter((_, k) => k !== i))}
        >
          <FieldGrid>
            <Field label="Hệ đào tạo" required>
              <SelectInput value={p.track_code} onChange={(v) => patch(i, { track_code: v })} options={TRACK_OPTIONS} />
            </Field>
            <Field label="Tên chương trình" required>
              <TextInput value={p.name_vi} onChange={(v) => patch(i, { name_vi: v })} />
            </Field>
            <Field label="Ngôn ngữ giảng dạy" required>
              <SelectInput
                value={joinLanguages(p.teaching_languages)}
                onChange={(v) => patch(i, { teaching_languages: splitLanguages(v) ?? [] })}
                options={LANGUAGE_OPTIONS}
              />
            </Field>
            <Field label="Học phí 1 kỳ (KRW)" hint={toMillions(p.tuition_per_term_krw)}>
              <NumberInput value={p.tuition_per_term_krw} onChange={(v) => setTermFee(i, v)} />
            </Field>
            <Field
              label="Học phí 1 năm (KRW)"
              hint={toMillions(p.tuition_per_year_krw) ?? `Tự tính bằng ${TERMS_PER_YEAR[p.track_code] ?? 2} kỳ`}
            >
              <NumberInput value={p.tuition_per_year_krw} onChange={(v) => patch(i, { tuition_per_year_krw: v })} />
            </Field>
            <Field label="Tổng chi phí năm đầu (VND)" hint="Gồm cả sinh hoạt phí, hiện ở trang So sánh trường">
              <NumberInput
                value={p.estimated_first_year_vnd}
                onChange={(v) => patch(i, { estimated_first_year_vnd: v })}
              />
            </Field>
            <Field label="TOPIK tối thiểu">
              <SelectInput
                value={p.min_topik === null ? "" : String(p.min_topik)}
                onChange={(v) => patch(i, { min_topik: v === "" ? null : Number(v) })}
                options={TOPIK_OPTIONS}
                emptyLabel="Chưa rõ"
              />
            </Field>
            <Field label="GPA tối thiểu (thang 10)">
              <NumberInput decimal value={p.min_gpa} onChange={(v) => patch(i, { min_gpa: v })} />
            </Field>
            <Field label="Số năm trống tối đa">
              <NumberInput value={p.max_gap_years} onChange={(v) => patch(i, { max_gap_years: v })} />
            </Field>
          </FieldGrid>

          <details className="rounded-lg border border-gray-200 bg-white">
            <summary className="flex min-h-11 cursor-pointer items-center px-3 text-sm font-semibold text-gray-700">
              Chi phí khác, thời gian học và nguồn số liệu
            </summary>
            <div className="border-t border-gray-100 p-3">
              <FieldGrid>
                <Field label="Phí hồ sơ (KRW)">
                  <NumberInput value={p.application_fee_krw} onChange={(v) => patch(i, { application_fee_krw: v })} />
                </Field>
                <Field label="Phí nhập học (KRW)">
                  <NumberInput value={p.admission_fee_krw} onChange={(v) => patch(i, { admission_fee_krw: v })} />
                </Field>
                <Field label="KTX 6 tháng (KRW)">
                  <NumberInput value={p.dorm_fee_6m_krw} onChange={(v) => patch(i, { dorm_fee_6m_krw: v })} />
                </Field>
                <Field label="Bảo hiểm 1 năm (KRW)">
                  <NumberInput
                    value={p.insurance_per_year_krw}
                    onChange={(v) => patch(i, { insurance_per_year_krw: v })}
                  />
                </Field>
                <Field label="Thời gian học (tháng)">
                  <NumberInput value={p.duration_months} onChange={(v) => patch(i, { duration_months: v })} />
                </Field>
                <Field label="Nguồn số liệu (link)">
                  <TextInput value={p.source_url} onChange={(v) => patch(i, { source_url: v })} placeholder="https://" />
                </Field>
              </FieldGrid>
            </div>
          </details>

          <MajorRows program={p} majorListId={majorListId} onChange={(change) => patch(i, change)} />
        </ItemCard>
      ))}
      <div className="flex flex-wrap gap-2">
        {Object.entries(TRACK_OPTIONS).map(([track, label]) => (
          <AddButton key={track} onClick={() => onChange([...programs, newProgram(programs, track)])}>
            {label}
          </AddButton>
        ))}
      </div>
    </>
  );
}
