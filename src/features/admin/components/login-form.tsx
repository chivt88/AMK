"use client";

import { useActionState } from "react";
import { login } from "../actions";
import { inputClass } from "./fields";

export function LoginForm() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-gray-800">Tên đăng nhập</span>
        <input name="username" autoComplete="username" autoCapitalize="none" required autoFocus className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1 block text-sm font-semibold text-gray-800">Mật khẩu</span>
        <input name="password" type="password" autoComplete="current-password" required className={inputClass} />
      </label>
      {error && (
        <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-800">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="min-h-11 w-full rounded-lg bg-brand px-5 text-sm font-bold text-white hover:bg-brand-dark disabled:bg-gray-300"
      >
        {pending ? "Đang đăng nhập…" : "Đăng nhập"}
      </button>
    </form>
  );
}
