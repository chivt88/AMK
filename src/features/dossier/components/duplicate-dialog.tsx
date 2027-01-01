"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { verifyDossier, type VerifyResult } from "../actions";

export type Verified = Extract<VerifyResult, { ok: true }>;

/** Hỏi "đã từng gửi hồ sơ chưa" và xác nhận chính chủ trước khi mở lại hồ sơ cũ. */
export function DuplicateDialog({
  question,
  onVerified,
  onNew,
  onExpired,
}: {
  question: { token: string; field: string; label: string };
  onVerified: (result: Verified) => void;
  onNew: () => void;
  onExpired: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [expired, setExpired] = useState(false);
  const close = expired ? onExpired : onNew;

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!answer.trim()) return setError("Hãy nhập thông tin để xác nhận.");
    setBusy(true);
    try {
      const result = await verifyDossier({ token: question.token, answer });
      if (result.ok) return onVerified(result);
      setError(result.error);
      setExpired(Boolean(result.expired));
    } catch (failure) {
      console.error(failure);
      setError("Mất kết nối. Hãy kiểm tra mạng rồi thử lại.");
    }
    setBusy(false);
  }

  return (
    <dialog
      ref={ref}
      aria-labelledby="duplicate-title"
      onCancel={(e) => {
        e.preventDefault(); // phím Esc: đóng qua state
        close();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-5 shadow-xl backdrop:bg-black/50 sm:p-6"
    >
      <h2 id="duplicate-title" className="text-lg font-bold text-gray-900">
        Có phải bạn đã từng gửi hồ sơ cho AMK không?
      </h2>
      <p className="mt-2 text-sm text-gray-600">
        Muốn sửa hồ sơ cũ, hãy nhập thông tin dưới đây đúng như lần trước để xác nhận chính chủ.
      </p>
      <form onSubmit={submit} noValidate className="mt-3">
        <label htmlFor="duplicate-answer" className="mb-1 block text-sm font-semibold text-gray-800">
          {question.label}
        </label>
        <input
          id="duplicate-answer"
          type={question.field.endsWith("phone") ? "tel" : question.field === "email" ? "email" : "text"}
          autoComplete="off"
          maxLength={200}
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            if (!expired) setError("");
          }}
          className="min-h-11 w-full rounded-lg border border-gray-300 px-3 py-2 text-base text-gray-900 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
        <p role="alert" className="mt-1 text-xs font-semibold text-red-600">
          {error}
        </p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row-reverse">
          <button
            type="submit"
            disabled={busy || expired}
            className="min-h-11 flex-1 rounded-lg bg-brand px-4 text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60"
          >
            {busy ? "Đang kiểm tra…" : "Sửa hồ sơ cũ"}
          </button>
          <button
            type="button"
            onClick={close}
            className="min-h-11 flex-1 rounded-lg border border-gray-300 px-4 text-sm font-semibold text-gray-800 hover:bg-gray-100"
          >
            {expired ? "Đóng" : "Nhập hồ sơ mới"}
          </button>
        </div>
      </form>
    </dialog>
  );
}
