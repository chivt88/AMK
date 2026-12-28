export const IMAGE_BUCKET = "site-images";

/** home_hero = ảnh giới thiệu đầu Trang chủ; mou = ảnh ký MOU ở trang Đối tác và Phụ huynh */
export const PLACEMENTS = ["home_hero", "mou"] as const;
export type Placement = (typeof PLACEMENTS)[number];

export interface SiteImage {
  id: number;
  placement: Placement;
  path: string;
  url: string;
  caption: string;
  sort_order: number;
}
