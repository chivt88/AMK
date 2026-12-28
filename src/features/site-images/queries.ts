import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { IMAGE_BUCKET, type Placement, type SiteImage } from "./types";

export const SITE_IMAGES_TAG = "site-images";

const loadSiteImages = unstable_cache(
  async (): Promise<SiteImage[]> => {
    const supabase = createPublicClient();
    const { data, error } = await supabase
      .from("site_images")
      .select("id, placement, path, caption, sort_order")
      .order("sort_order")
      .order("id")
      .overrideTypes<Omit<SiteImage, "url">[], { merge: false }>();
    if (error) throw new Error(`Không đọc được ảnh từ Supabase: ${error.message}`);
    const bucket = supabase.storage.from(IMAGE_BUCKET);
    return data.map((image) => ({ ...image, url: bucket.getPublicUrl(image.path).data.publicUrl }));
  },
  [SITE_IMAGES_TAG],
  { revalidate: 300, tags: [SITE_IMAGES_TAG] },
);

/** Ảnh chỉ để trang trí: lỗi thì trả về rỗng, trang dùng ảnh có sẵn chứ không sập. */
export async function getSiteImages(placement: Placement): Promise<SiteImage[]> {
  try {
    return (await loadSiteImages()).filter((image) => image.placement === placement);
  } catch (error) {
    console.error(error);
    return [];
  }
}
