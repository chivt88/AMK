/** Mã có chữ ký và hạn dùng, để trình duyệt không đổi được hồ sơ hay câu hỏi. Chỉ dùng ở máy chủ. */
import { createHmac, timingSafeEqual } from "node:crypto";

export type TokenPayload =
  | { t: "question"; d: string; f: string; exp: number }
  | { t: "edit"; d: string; exp: number };

/** Khóa riêng cho từng mục đích, suy ra từ khóa bí mật của máy chủ. */
export const deriveKey = (secret: string, purpose: string): Buffer =>
  createHmac("sha256", secret).update(purpose).digest();

const sign = (body: string, secret: string) =>
  createHmac("sha256", deriveKey(secret, "amk-dossier-token-v1")).update(body).digest("base64url");

export function signToken(payload: TokenPayload, secret: string): string {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body, secret)}`;
}

/** Trả về nội dung nếu đúng chữ ký, đúng loại và còn hạn; ngược lại null. */
export function readToken<T extends TokenPayload["t"]>(
  token: string,
  type: T,
  secret: string,
  now: number = Date.now(),
): Extract<TokenPayload, { t: T }> | null {
  const [body, signature, extra] = token.split(".");
  if (!body || !signature || extra !== undefined) return null;
  const expected = Buffer.from(sign(body, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  // Chữ ký đúng nghĩa là chính máy chủ tạo ra nội dung này
  const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as TokenPayload;
  return payload.t === type && payload.exp > now ? (payload as Extract<TokenPayload, { t: T }>) : null;
}
