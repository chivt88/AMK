"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdminClient } from "@/features/admin/auth";

export async function markSubmission(form: FormData): Promise<void> {
  const supabase = await requireAdminClient();
  const { id, status } = z
    .object({ id: z.uuid(), status: z.enum(["new", "done"]) })
    .parse({ id: form.get("id"), status: form.get("status") });
  const { error } = await supabase
    .from("fct_submission")
    .update({ status })
    .eq("submission_id", id)
    .in("status", ["new", "done"]);
  if (error) throw new Error("Chưa đổi được trạng thái, hãy thử lại.");
  revalidatePath("/admin/ho-so-gui", "layout");
}
