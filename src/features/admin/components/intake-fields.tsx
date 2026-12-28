"use client";

import { formatIntakeTerm } from "@/features/universities/utils";
import { INTAKE_STATUS_OPTIONS, TRACK_OPTIONS } from "../options";
import type { Intake } from "../types";
import { AddButton, DateInput, Field, FieldGrid, inputClass, ItemCard, SelectInput, YesNoInput } from "./fields";

const MONTHS = Object.fromEntries(
  Array.from({ length: 12 }, (_, i) => [String(i + 1).padStart(2, "0"), `Tháng ${i + 1}`]),
);

function nextTerm(intakes: Intake[]): string {
  const last = intakes.map((i) => i.intake_term).sort().at(-1);
  const [year, month] = (last ?? `${new Date().getFullYear()}-12`).split("-").map(Number);
  // Các trường Hàn nhập học tháng 3, 6, 9, 12
  const next = [3, 6, 9, 12].find((m) => m > month);
  return next ? `${year}-${String(next).padStart(2, "0")}` : `${year + 1}-03`;
}

export function IntakeFields({ intakes, onChange }: { intakes: Intake[]; onChange: (intakes: Intake[]) => void }) {
  const patch = (index: number, change: Partial<Intake>) =>
    onChange(intakes.map((x, i) => (i === index ? { ...x, ...change } : x)));

  const add = (track: string) =>
    onChange([
      ...intakes,
      {
        track_code: track,
        intake_term: nextTerm(intakes.filter((i) => i.track_code === track)),
        open_date: null,
        deadline_date: null,
        enrollment_date: null,
        is_open: null,
        test_fields: [],
      },
    ]);

  return (
    <>
      {intakes.map((x, i) => {
        const [year, month] = x.intake_term.split("-");
        const title = `${formatIntakeTerm(x.intake_term)} · ${x.track_code}`;
        return (
          <ItemCard
            key={i}
            title={title}
            removeLabel={`Xóa ${title}`}
            onRemove={() => onChange(intakes.filter((_, k) => k !== i))}
          >
            <FieldGrid>
              <Field label="Hệ đào tạo" required>
                <SelectInput value={x.track_code} onChange={(v) => patch(i, { track_code: v })} options={TRACK_OPTIONS} />
              </Field>
              <Field label="Tháng nhập học" required>
                <SelectInput value={month} onChange={(v) => patch(i, { intake_term: `${year}-${v}` })} options={MONTHS} />
              </Field>
              <Field label="Năm nhập học" required>
                <input
                  type="number"
                  min={2020}
                  max={2099}
                  value={year}
                  onChange={(e) => patch(i, { intake_term: `${e.target.value}-${month}` })}
                  className={inputClass}
                />
              </Field>
              <Field label="Trạng thái">
                <YesNoInput
                  value={x.is_open}
                  onChange={(v) => patch(i, { is_open: v })}
                  options={INTAKE_STATUS_OPTIONS}
                  emptyLabel="Chưa mở / chưa rõ"
                />
              </Field>
              <Field label="Ngày mở nhận hồ sơ">
                <DateInput value={x.open_date} onChange={(v) => patch(i, { open_date: v })} />
              </Field>
              <Field label="Hạn nộp hồ sơ">
                <DateInput value={x.deadline_date} onChange={(v) => patch(i, { deadline_date: v })} />
              </Field>
              <Field label="Ngày nhập học">
                <DateInput value={x.enrollment_date} onChange={(v) => patch(i, { enrollment_date: v })} />
              </Field>
            </FieldGrid>
          </ItemCard>
        );
      })}
      <div className="flex flex-wrap gap-2">
        {Object.entries(TRACK_OPTIONS).map(([track, label]) => (
          <AddButton key={track} onClick={() => add(track)}>
            {label}
          </AddButton>
        ))}
      </div>
    </>
  );
}
