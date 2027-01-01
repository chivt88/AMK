"use server";

import { createHmac, randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { createServiceClient } from "@/lib/supabase/service";
import { CONSENT_VERSION } from "./consent";
import { ALL_FIELDS, DOSSIER_BUCKET, fileExtension } from "./fields";
import { toCode, toLatinName, toPhone, vnStamp } from "./format";
import { VERIFY_FIELDS, answerMatches, normalizePhone, pickQuestion, type VerifyField } from "./match";
import {
  answerInput,
  fieldError,
  identityInput,
  parseDetails,
  submissionInput,
  type Identity,
  type SubmissionInput,
} from "./schema";
import { deriveKey, readToken, signToken } from "./token";

export type StartResult =
  | { ok: true; id: string; editToken: string; uploads: { path: string; token: string }[] }
  | { ok: false; error: string; expired?: boolean };

export type LookupResult = { token: string; field: string; label: string } | null;

export interface PreviousFile {
  file_id: number;
  doc_type: string;
  original_name: string;
  uploaded_at: string;
}

export type VerifyResult =
  | { ok: true; editToken: string; values: Record<string, string>; files: PreviousFile[] }
  | { ok: false; error: string; expired?: boolean };

const RETRY = "Chưa gửi được hồ sơ. Hãy thử lại sau ít phút hoặc gửi qua Zalo 098 447 33 99.";
const CHECK_RETRY = "Chưa kiểm tra được. Hãy thử lại sau ít phút hoặc nhắn Zalo 098 447 33 99.";
const MAX_PER_PHONE_PER_HOUR = 5;
const MAX_LOOKUPS_PER_IP_PER_HOUR = 30;
const MAX_WRONG_ANSWERS_PER_HOUR = 5;
const EDIT_TOKEN_MS = 3_600_000;
const QUESTION_TOKEN_MS = 900_000;

const hourAgo = () => new Date(Date.now() - 3_600_000).toISOString();
// createServiceClient() báo lỗi trước nếu thiếu biến này
const secret = () => process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

type Db = ReturnType<typeof createServiceClient>;

/** Băm địa chỉ IP: đủ để đếm, không lưu địa chỉ thật. */
async function ipHash(): Promise<string> {
  const h = await headers();
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  return createHmac("sha256", deriveKey(secret(), "amk-dossier-ip-v1")).update(ip).digest("hex");
}

/** Bản hiện hành của một hồ sơ: mọi ô đã lưu, gộp thành một đối tượng. */
async function currentValues(supabase: Db, dossierId: string): Promise<Record<string, string> | null> {
  const { data, error } = await supabase
    .from("dim_student")
    .select("full_name, birth_date, passport_no, phone, details")
    .eq("dossier_id", dossierId)
    .gte("exp_date", "9999-01-01")
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  const { details, ...key } = data;
  const all: Record<string, string> = { ...(details as Record<string, string>), ...key };
  // Chỉ giữ các ô còn trong form
  return Object.fromEntries(ALL_FIELDS.flatMap((f) => (all[f.name] ? [[f.name, String(all[f.name])]] : [])));
}

/** Chuẩn hóa 4 ô như lúc lưu; null nếu có ô trống hoặc chưa đúng. */
function cleanIdentity(input: Identity) {
  const invalid = (["full_name", "birth_date", "passport_no", "phone"] as const).some((name) => {
    const field = ALL_FIELDS.find((f) => f.name === name)!;
    return !input[name].trim() || fieldError(field, input[name]) !== null;
  });
  if (invalid) return null;
  return {
    full_name: toLatinName(input.full_name).trim(),
    birth_date: input.birth_date.trim(),
    passport_no: toCode(input.passport_no),
    phone: toPhone(input.phone),
  };
}

/** Người này đã từng gửi chưa? Chỉ trả về câu hỏi xác minh, không trả dữ liệu đã lưu. */
export async function lookupDossier(input: Identity): Promise<LookupResult> {
  const parsed = identityInput.safeParse(input);
  const identity = parsed.success ? cleanIdentity(parsed.data) : null;
  if (!identity) return null;

  const supabase = createServiceClient();
  const ip = await ipHash();
  // Ghi trước rồi mới đếm, để gửi dồn nhiều lượt cùng lúc cũng không vượt được giới hạn
  const logged = await supabase.from("fct_lookup").insert({ kind: "lookup", ip_hash: ip }).select("lookup_id").single();
  const recent = await supabase
    .from("fct_lookup")
    .select("lookup_id", { count: "exact", head: true })
    .eq("kind", "lookup")
    .eq("ip_hash", ip)
    .gte("created_at", hourAgo());
  if (logged.error || recent.error) {
    console.error("dossier.lookupLog", logged.error ?? recent.error);
    return null;
  }
  if ((recent.count ?? 0) > MAX_LOOKUPS_PER_IP_PER_HOUR) return null;

  const found = await supabase.rpc("dossier_find", {
    p_full_name: identity.full_name,
    p_birth_date: identity.birth_date,
    p_passport_no: identity.passport_no,
    p_phone_norm: normalizePhone(identity.phone),
  });
  if (found.error) {
    console.error("dossier.find", found.error);
    return null;
  }
  const dossierId = (found.data as { dossier_id: string }[])[0]?.dossier_id;
  if (!dossierId) return null;

  const stored = await currentValues(supabase, dossierId);
  if (!stored) return null;
  await supabase.from("fct_lookup").update({ dossier_id: dossierId, success: true }).eq("lookup_id", logged.data.lookup_id);

  const field = pickQuestion(stored, { passport_no: identity.passport_no, phone: identity.phone });
  return {
    token: signToken({ t: "question", d: dossierId, f: field, exp: Date.now() + QUESTION_TOKEN_MS }, secret()),
    field,
    label: ALL_FIELDS.find((f) => f.name === field)?.label ?? field,
  };
}

/** Trả lời đúng câu xác minh mới được nạp lại hồ sơ cũ và cấp mã sửa. */
export async function verifyDossier(input: { token: string; answer: string }): Promise<VerifyResult> {
  const parsed = answerInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: CHECK_RETRY };
  const supabase = createServiceClient();
  const question = readToken(parsed.data.token, "question", secret());
  if (!question || !(VERIFY_FIELDS as readonly string[]).includes(question.f)) {
    return { ok: false, expired: true, error: "Câu hỏi đã hết hạn. Hãy đóng hộp này rồi bấm vào một ô bất kỳ ở trên và bấm ra ngoài." };
  }

  // Mọi lượt trả lời ghi trước là sai, đúng thì sửa lại
  const logged = await supabase
    .from("fct_lookup")
    .insert({ kind: "answer", ip_hash: await ipHash(), dossier_id: question.d })
    .select("lookup_id")
    .single();
  const wrong = await supabase
    .from("fct_lookup")
    .select("lookup_id", { count: "exact", head: true })
    .eq("kind", "answer")
    .eq("success", false)
    .eq("dossier_id", question.d)
    .gte("created_at", hourAgo());
  if (logged.error || wrong.error) {
    console.error("dossier.answerLog", logged.error ?? wrong.error);
    return { ok: false, error: CHECK_RETRY };
  }
  if ((wrong.count ?? 0) > MAX_WRONG_ANSWERS_PER_HOUR) {
    return { ok: false, error: "Đã trả lời sai quá nhiều lần. Hãy thử lại sau 1 giờ, nhập hồ sơ mới hoặc nhắn Zalo cho AMK." };
  }

  try {
    const stored = await currentValues(supabase, question.d);
    const field = question.f as VerifyField;
    if (!stored || !answerMatches(field, stored[field] ?? "", parsed.data.answer)) {
      return { ok: false, error: "Chưa đúng với hồ sơ đã lưu. Hãy kiểm tra lại." };
    }
    await supabase.from("fct_lookup").update({ success: true }).eq("lookup_id", logged.data.lookup_id);
    // Lấy danh sách file của lần nộp hợp lệ mới nhất qua fct_submission_file
    const latestSub = await supabase
      .from("fct_submission")
      .select("submission_id")
      .eq("dossier_id", question.d)
      .in("status", ["new", "done"])
      .order("submitted_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (latestSub.error) throw latestSub.error;

    let prevFiles: PreviousFile[] = [];
    if (latestSub.data) {
      const linked = await supabase
        .from("fct_submission_file")
        .select("fct_file!inner(file_id, doc_type, original_name, uploaded_at)")
        .eq("submission_id", latestSub.data.submission_id);
      if (linked.error) throw linked.error;
      prevFiles = (linked.data as unknown as { fct_file: PreviousFile }[])
        .map((r) => r.fct_file)
        .sort((a, b) => a.uploaded_at.localeCompare(b.uploaded_at));
    }

    return {
      ok: true,
      editToken: signToken({ t: "edit", d: question.d, exp: Date.now() + EDIT_TOKEN_MS }, secret()),
      values: stored,
      files: prevFiles,
    };
  } catch (error) {
    console.error("dossier.verify", error);
    return { ok: false, error: CHECK_RETRY };
  }
}

/** Bước 1: kiểm tra dữ liệu, cấp đường tải file (mỗi file một mã riêng) rồi ghi hồ sơ. */
export async function startSubmission(input: SubmissionInput): Promise<StartResult> {
  const parsed = submissionInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Thông tin hoặc file chưa hợp lệ. Hãy kiểm tra lại." };
  const { data: details, errors } = parseDetails(parsed.data.details);
  const firstError = Object.values(errors)[0];
  if (firstError) return { ok: false, error: firstError };

  const supabase = createServiceClient();
  const { full_name, phone, passport_no, birth_date = "", ...rest } = details;

  // Hồ sơ nào được sửa chỉ lấy từ mã đã ký, không tin trình duyệt
  let dossierId: string = randomUUID();
  if (parsed.data.edit_token) {
    const edit = readToken(parsed.data.edit_token, "edit", secret());
    if (!edit) return { ok: false, expired: true, error: "Phiên sửa hồ sơ đã hết hạn. Hãy xác nhận lại." };
    dossierId = edit.d;
  }

  const recent = await supabase
    .from("dim_student")
    .select("student_sk", { count: "exact", head: true })
    .eq("phone_norm", normalizePhone(phone))
    .gte("eff_date", hourAgo());
  if (recent.error) {
    console.error("dossier.count", recent.error);
    return { ok: false, error: RETRY };
  }
  if ((recent.count ?? 0) >= MAX_PER_PHONE_PER_HOUR) {
    return { ok: false, error: "Số điện thoại này đã gửi nhiều lần trong một giờ. Hãy thử lại sau hoặc nhắn Zalo cho AMK." };
  }

  // Tên file trên kho do máy chủ đặt (kèm ngày giờ), không dùng tên khách gửi lên
  const submissionId = randomUUID();
  const now = new Date();
  const files = parsed.data.files.map((f, i) => ({
    ...f,
    path: `${submissionId}/${f.doc_type}-${vnStamp(now)}-${i + 1}.${fileExtension(f.original_name)}`,
  }));
  const uploads: { path: string; token: string }[] = [];
  for (const file of files) {
    const signed = await supabase.storage.from(DOSSIER_BUCKET).createSignedUploadUrl(file.path);
    if (signed.error) {
      console.error("dossier.signedUpload", signed.error);
      return { ok: false, error: RETRY };
    }
    uploads.push({ path: file.path, token: signed.data.token });
  }

  const saved = await supabase.rpc("dossier_submit", {
    p_dossier_id: dossierId,
    p_submission_id: submissionId,
    p_full_name: full_name,
    p_birth_date: birth_date,
    p_passport_no: passport_no,
    p_phone: phone,
    p_details: rest,
    p_consent_version: CONSENT_VERSION,
    p_uploaded_at: now.toISOString(),
    p_files: files,
    p_kept_file_ids: parsed.data.kept_file_ids ?? [],
  });
  if (saved.error) {
    console.error("dossier.submit", saved.error);
    return { ok: false, error: RETRY };
  }
  // Mã này để lần "Gửi lại" sau lỗi mạng không tạo thành một hồ sơ thứ hai
  const editToken = signToken({ t: "edit", d: dossierId, exp: Date.now() + EDIT_TOKEN_MS }, secret());
  return { ok: true, id: submissionId, editToken, uploads };
}

/** Bước 2: sau khi trình duyệt tải xong, kiểm tra file đã nằm trong kho rồi mới ghi nhận là đã gửi. */
export async function finishSubmission(id: string): Promise<{ ok: boolean; error?: string }> {
  const parsedId = z.uuid().safeParse(id);
  if (!parsedId.success) return { ok: false, error: RETRY };
  const supabase = createServiceClient();

  const expected = await supabase.from("fct_file").select("path").eq("submission_id", parsedId.data);
  const stored = await supabase.storage.from(DOSSIER_BUCKET).list(parsedId.data, { limit: 100 });
  if (expected.error || stored.error) return { ok: false, error: RETRY };
  const names = new Set(stored.data.map((o) => `${parsedId.data}/${o.name}`));
  if (!expected.data.every((f) => names.has(String(f.path)))) {
    return { ok: false, error: "Có file chưa tải xong. Hãy bấm Gửi lại." };
  }

  const { error } = await supabase
    .from("fct_submission")
    .update({ status: "new" })
    .eq("submission_id", parsedId.data)
    .eq("status", "uploading");
  return error ? { ok: false, error: RETRY } : { ok: true };
}
