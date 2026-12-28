"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, Save, Trash2 } from "lucide-react";
import { IMAGE_BUCKET, type Placement, type SiteImage } from "@/features/site-images/types";
import { resizeImage } from "@/lib/resize-image";
import { createClient } from "@/lib/supabase/client";
import { addSiteImage, deleteSiteImage, updateSiteImages } from "../actions";
import { ErrorList, Field, TextInput } from "./fields";

export function ImageManager({
  placement,
  title,
  description,
  initial,
}: {
  placement: Placement;
  title: string;
  description: string;
  initial: SiteImage[];
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [images, setImages] = useState(initial);
  const [seen, setSeen] = useState(initial);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<string[]>([]);

  // Máy chủ gửi danh sách mới (sau khi thêm hoặc xóa ảnh): giữ lại chú thích đang gõ dở
  if (seen !== initial) {
    setSeen(initial);
    const typed = new Map(images.map((i) => [i.id, i]));
    setImages(dirty ? initial.map((i) => ({ ...i, caption: typed.get(i.id)?.caption ?? i.caption })) : initial);
  }

  const start = (label: string) => {
    setBusy(label);
    setMessage("");
    setErrors([]);
  };

  const upload = async (files: File[]) => {
    const failed: string[] = [];
    let order = Math.max(0, ...images.map((i) => i.sort_order));
    let added = 0;
    const bucket = createClient().storage.from(IMAGE_BUCKET);
    for (const [n, file] of files.entries()) {
      start(`Đang tải ảnh ${n + 1}/${files.length}…`);
      try {
        const { blob, extension } = await resizeImage(file);
        const path = `${placement}/${crypto.randomUUID()}.${extension}`;
        const stored = await bucket.upload(path, blob, { contentType: blob.type, cacheControl: "31536000" });
        if (stored.error) throw stored.error;
        order += 10;
        const result = await addSiteImage({ placement, path, caption: "", sort_order: order });
        if (!result.ok) {
          await bucket.remove([path]);
          failed.push(`${file.name}: ${result.error}`);
        } else {
          added += 1;
        }
      } catch (error) {
        console.error(error);
        failed.push(`${file.name}: không tải lên được. Hãy dùng ảnh JPG hoặc PNG và kiểm tra kết nối mạng.`);
      }
    }
    setBusy(null);
    setErrors(failed);
    if (added > 0) setMessage(`Đã thêm ${added} ảnh. Bạn có thể ghi chú thích rồi bấm Lưu.`);
    if (inputRef.current) inputRef.current.value = "";
    router.refresh();
  };

  const save = async () => {
    start("Đang lưu…");
    const updates = images.map((image, i) => ({ id: image.id, caption: image.caption, sort_order: (i + 1) * 10 }));
    const result = await updateSiteImages(updates).catch(() => ({ ok: false as const, error: "Mất kết nối mạng, hãy bấm Lưu lại." }));
    setBusy(null);
    if (!result.ok) return setErrors([result.error]);
    setDirty(false);
    setMessage("Đã lưu, web đã cập nhật.");
    router.refresh();
  };

  const remove = async (image: SiteImage) => {
    if (!window.confirm("Xóa hẳn ảnh này khỏi web? Không khôi phục được.")) return;
    start("Đang xóa…");
    const result = await deleteSiteImage(image.id).catch(() => ({ ok: false as const, error: "Mất kết nối mạng, hãy thử lại." }));
    setBusy(null);
    if (!result.ok) return setErrors([result.error]);
    setMessage("Đã xóa ảnh.");
    router.refresh();
  };

  const move = (index: number, step: -1 | 1) => {
    const next = [...images];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    setImages(next);
    setDirty(true);
  };

  return (
    <section className="space-y-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-2xl">
          <h2 className="text-lg font-bold text-gray-900">
            {title} ({images.length})
          </h2>
          <p className="mt-0.5 text-sm text-gray-600">{description}</p>
        </div>
        <label
          className={`inline-flex min-h-11 items-center gap-2 rounded-lg px-5 text-sm font-bold text-white focus-within:ring-2 focus-within:ring-brand/40 ${
            busy ? "cursor-not-allowed bg-gray-300" : "cursor-pointer bg-brand hover:bg-brand-dark"
          }`}
        >
          <ImagePlus className="h-4 w-4" />
          Thêm ảnh
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            disabled={busy !== null}
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              if (files.length > 0) void upload(files);
            }}
            className="sr-only"
          />
        </label>
      </div>

      <p aria-live="polite" className="text-sm font-semibold text-emerald-700 empty:hidden">
        {busy ? (
          <span className="flex items-center gap-2 text-gray-700">
            <Loader2 className="h-4 w-4 animate-spin" />
            {busy}
          </span>
        ) : (
          message
        )}
      </p>
      <ErrorList title="Có việc chưa xong:" errors={errors} />

      {images.length === 0 ? (
        <p className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-6 text-center text-sm text-gray-600">
          Chưa có ảnh nào, web đang dùng ảnh mặc định. Thêm ảnh đầu tiên thì ảnh mặc định tự ẩn.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {images.map((image, i) => (
            <li key={image.id} className="space-y-3 rounded-xl border border-gray-200 p-3">
              <Image
                src={image.url}
                alt={image.caption || `Ảnh ${i + 1}`}
                width={400}
                height={300}
                className="aspect-[4/3] w-full rounded-lg bg-gray-100 object-cover"
              />
              <Field label="Chú thích">
                <TextInput
                  value={image.caption}
                  onChange={(caption) => {
                    setImages(images.map((x) => (x.id === image.id ? { ...x, caption } : x)));
                    setDirty(true);
                  }}
                  placeholder={placement === "mou" ? "Ký MOU với Đại học …, tháng 3/2026" : "Học viên AMK tại sân bay"}
                />
              </Field>
              <div className="flex items-center justify-between">
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Đưa ảnh lên trước"
                    disabled={i === 0}
                    onClick={() => move(i, -1)}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-300 text-gray-700 hover:border-brand disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Đưa ảnh ra sau"
                    disabled={i === images.length - 1}
                    onClick={() => move(i, 1)}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-gray-300 text-gray-700 hover:border-brand disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                </div>
                <button
                  type="button"
                  disabled={busy !== null}
                  onClick={() => void remove(image)}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-gray-600 hover:bg-red-50 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                  Xóa
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {dirty && (
        <button
          type="button"
          onClick={save}
          disabled={busy !== null}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand px-6 text-sm font-bold text-white hover:bg-brand-dark disabled:bg-gray-300"
        >
          <Save className="h-4 w-4" />
          Lưu chú thích và thứ tự
        </button>
      )}
    </section>
  );
}
