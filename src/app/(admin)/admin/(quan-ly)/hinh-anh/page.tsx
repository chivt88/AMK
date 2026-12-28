import { ImageManager } from "@/features/admin/components/image-manager";
import { getSiteImages } from "@/features/site-images/queries";

export default async function SiteImagesPage() {
  const [hero, mou] = await Promise.all([getSiteImages("home_hero"), getSiteImages("mou")]);
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-extrabold text-gray-900">Hình ảnh trên web</h1>
        <p className="mt-1 text-sm text-gray-600">Ảnh nặng cũng không sao, hệ thống tự thu nhỏ trước khi tải lên.</p>
      </div>
      <ImageManager
        placement="home_hero"
        title="Ảnh giới thiệu đầu Trang chủ"
        description="Có nhiều ảnh thì Trang chủ tự chuyển lần lượt. Nên dùng ảnh nằm ngang."
        initial={hero}
      />
      <ImageManager
        placement="mou"
        title="Ảnh ký kết MOU"
        description="Hiện ở trang Đối tác và trang Phụ huynh."
        initial={mou}
      />
    </div>
  );
}
