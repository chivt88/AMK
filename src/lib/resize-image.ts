const MAX_EDGE = 1600;
const QUALITY = 0.85;

/** Thu nhỏ ảnh ngay trên máy người dùng để tải lên nhanh và web nhẹ. Tự xoay đúng chiều ảnh chụp điện thoại. */
export async function resizeImage(file: File): Promise<{ blob: Blob; extension: "webp" | "jpg" }> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Trình duyệt không hỗ trợ xử lý ảnh");
  // Nền trắng cho ảnh PNG trong suốt khi phải lưu JPG
  context.fillStyle = "#fff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const encode = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, QUALITY));
  const webp = await encode("image/webp");
  // Safari cũ không ghi được WebP và trả về PNG
  if (webp?.type === "image/webp") return { blob: webp, extension: "webp" };
  const jpg = await encode("image/jpeg");
  if (!jpg) throw new Error("Không xử lý được ảnh");
  return { blob: jpg, extension: "jpg" };
}
