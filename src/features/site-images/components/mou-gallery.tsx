import Image from "next/image";
import { getSiteImages } from "../queries";

// Ảnh tạm, tự ẩn khi trang quản trị có ảnh MOU đầu tiên
const PLACEHOLDER = [
  { url: "/images/amk-students.png", caption: "Ảnh minh họa. AMK đang cập nhật ảnh ký kết với các trường." },
];

export async function MouGallery() {
  const uploaded = await getSiteImages("mou");
  const images = uploaded.length > 0 ? uploaded : PLACEHOLDER;

  return (
    <section id="ky-ket-mou" className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
      <h2 className="text-xl font-bold text-gray-900">Hình ảnh ký kết MOU với các trường</h2>
      <p className="mt-1.5 text-sm text-gray-600">
        AMK làm việc và ký kết hợp tác trực tiếp với các trường đại học, cao đẳng tại Hàn Quốc.
      </p>
      <div
        className={`mt-5 grid gap-4 ${images.length > 1 ? "sm:grid-cols-2" : ""} ${images.length > 2 ? "lg:grid-cols-3" : ""}`}
      >
        {images.map((image) => (
          <figure key={image.url} className="overflow-hidden rounded-xl border border-gray-200 bg-gray-50">
            <Image
              src={image.url}
              alt={image.caption || "Lễ ký kết MOU của AMK"}
              width={800}
              height={600}
              sizes="(min-width: 1024px) 320px, (min-width: 640px) 50vw, 100vw"
              className={`w-full object-cover ${images.length > 1 ? "aspect-[4/3]" : "aspect-[4/3] sm:aspect-[2/1]"}`}
            />
            {image.caption && <figcaption className="px-4 py-3 text-sm text-gray-700">{image.caption}</figcaption>}
          </figure>
        ))}
      </div>
    </section>
  );
}
