"use client";

import { useEffect, useRef, useState } from "react";
import { ExternalLink, ImageIcon, Play, X } from "lucide-react";
import { embedUrl, FACEBOOK_PAGE_URL, kindOf } from "../facebook-video";

const TILE_HEIGHT = 187;
// Khung Facebook dựng ở cỡ chuẩn rồi thu nhỏ, vì Facebook không nhận chiều rộng quá nhỏ
const FRAMES = {
  photo: { width: 350, height: 440 },
  reel: { width: 270, height: 480 },
  video: { width: 480, height: 270 },
};
// Cỡ khi mở lớn
const DIALOG_FRAMES = {
  photo: { embedWidth: 500, style: { width: "min(88vw, 500px)", height: "min(100dvh - 120px, 816px)" } },
  reel: { embedWidth: 456, style: { width: "min(92vw, 456px, (100dvh - 120px) * 9 / 16)", aspectRatio: "9 / 16" } },
  video: { embedWidth: 960, style: { width: "min(92vw, 960px, (100dvh - 120px) * 16 / 9)", aspectRatio: "16 / 9" } },
};

function MediaTile({ url, label, onOpen }: { url: string; label: string; onOpen: () => void }) {
  const kind = kindOf(url);
  const { width, height } = FRAMES[kind];
  const scale = TILE_HEIGHT / height;
  const Icon = kind === "photo" ? ImageIcon : Play;
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Xem ${label}`}
      style={{ width: Math.round(width * scale), height: TILE_HEIGHT }}
      className="relative shrink-0 snap-start overflow-hidden rounded-xl bg-gray-900 shadow-sm ring-brand hover:ring-2 focus-visible:ring-2"
    >
      <Icon className="absolute inset-0 m-auto h-8 w-8 text-white/70" />
      {/* Chỉ là hình xem trước: bấm vào thì mở lớn */}
      <iframe
        src={embedUrl(url, { width })}
        title={`${label} của AMK trên Facebook`}
        loading="lazy"
        tabIndex={-1}
        style={{ width, height, transform: `scale(${scale})` }}
        className="pointer-events-none absolute left-0 top-0 max-w-none origin-top-left"
      />
    </button>
  );
}

function MediaDialog({ url, onClose }: { url: string; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const kind = kindOf(url);
  const { embedWidth, style } = DIALOG_FRAMES[kind];
  useEffect(() => ref.current?.showModal(), []);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
      aria-label={kind === "photo" ? "Xem ảnh" : "Xem video"}
      className="m-auto max-w-none rounded-2xl bg-white p-3 backdrop:bg-black/80"
    >
      <div className="flex items-center justify-between gap-4 pb-2">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 px-1 text-sm font-semibold text-brand hover:underline"
        >
          Xem trên Facebook
          <ExternalLink className="h-4 w-4" />
        </a>
        <button
          type="button"
          aria-label="Đóng"
          onClick={() => ref.current?.close()}
          className="flex h-11 w-11 items-center justify-center rounded-lg text-gray-700 hover:bg-gray-100"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <iframe
        src={embedUrl(url, { width: embedWidth, autoplay: kind !== "photo" })}
        title={kind === "photo" ? "Ảnh của AMK trên Facebook" : "Video của AMK trên Facebook"}
        allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
        allowFullScreen
        style={style}
        className={`rounded-lg ${kind === "photo" ? "bg-gray-50" : "bg-gray-900"}`}
      />
    </dialog>
  );
}

function MediaPanel({
  title,
  itemLabel,
  urls,
  onOpen,
}: {
  title: string;
  itemLabel: string;
  urls: string[];
  onOpen: (url: string) => void;
}) {
  return (
    <div className="min-w-0 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <h3 className="text-base font-bold text-gray-900">{title}</h3>
      <div className="mt-2 flex snap-x gap-3 overflow-x-auto p-1 pb-3" style={{ minHeight: TILE_HEIGHT + 16 }}>
        {urls.map((url, i) => (
          <MediaTile key={url} url={url} label={`${itemLabel} ${i + 1}`} onOpen={() => onOpen(url)} />
        ))}
      </div>
    </div>
  );
}

/** Ảnh bên trái, video bên phải, lấy từ Facebook. Chỉ tải khi khách kéo tới gần. */
export function FacebookMedia({ photos, videos }: { photos: string[]; videos: string[] }) {
  const sectionRef = useRef<HTMLElement>(null);
  const [near, setNear] = useState(false);
  const [openUrl, setOpenUrl] = useState<string | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setNear(true);
        observer.disconnect();
      },
      { rootMargin: "400px" },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="hinh-anh-video" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-x-4">
        <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">Hình ảnh &amp; video từ AMK</h2>
        <a
          href={FACEBOOK_PAGE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-brand hover:underline"
        >
          Xem thêm trên Facebook
          <ExternalLink className="h-4 w-4" />
        </a>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <MediaPanel title="Hình ảnh" itemLabel="Ảnh" urls={near ? photos : []} onOpen={setOpenUrl} />
        <MediaPanel title="Video" itemLabel="Video" urls={near ? videos : []} onOpen={setOpenUrl} />
      </div>
      {openUrl && <MediaDialog url={openUrl} onClose={() => setOpenUrl(null)} />}
    </section>
  );
}
