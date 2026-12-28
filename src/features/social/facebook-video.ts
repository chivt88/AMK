export const FACEBOOK_PAGE_URL = "https://www.facebook.com/amkorea.vn/";

/** Ảnh ở cuối Trang chủ, dòng trên hiện trước. Tạm nhập tay cho đến khi lấy tự động qua API Facebook. */
export const PHOTO_URLS = [
  "https://www.facebook.com/photo.php?fbid=122152854519050727",
  "https://www.facebook.com/photo.php?fbid=122152593069050727",
  "https://www.facebook.com/photo.php?fbid=122151815655050727",
  "https://www.facebook.com/photo.php?fbid=122151785811050727",
  "https://www.facebook.com/photo.php?fbid=122149977003050727",
  "https://www.facebook.com/photo.php?fbid=122149583157050727",
  "https://www.facebook.com/photo.php?fbid=122147381145050727",
];

/** Video ở cuối Trang chủ, dòng trên hiện trước. Tạm nhập tay cho đến khi lấy tự động qua API Facebook. */
export const VIDEO_URLS = [
  "https://www.facebook.com/reel/1499165888843152",
  "https://www.facebook.com/reel/1221006290249064",
  "https://www.facebook.com/reel/2472361020204831",
  "https://www.facebook.com/reel/4655669344703109",
  "https://www.facebook.com/reel/29314095134938165",
  "https://www.facebook.com/reel/2293720471234551",
  "https://www.facebook.com/reel/1664543888491627",
  "https://www.facebook.com/reel/1503273974985171",
  "https://www.facebook.com/reel/1849539516171477",
  "https://www.facebook.com/reel/1846964823117959",
];

type MediaKind = "photo" | "reel" | "video";

export function kindOf(url: string): MediaKind {
  if (url.includes("/photo")) return "photo";
  return url.includes("/reel/") ? "reel" : "video";
}

export function embedUrl(url: string, options: { width: number; autoplay?: boolean }): string {
  const params = new URLSearchParams({ href: url, show_text: "false", width: String(options.width) });
  if (options.autoplay) params.set("autoplay", "true");
  // Facebook dùng khung bài viết cho ảnh, khung video cho reel và video
  const plugin = kindOf(url) === "photo" ? "post" : "video";
  return `https://www.facebook.com/plugins/${plugin}.php?${params}`;
}
