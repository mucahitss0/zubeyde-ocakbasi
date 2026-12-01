"use server";

import { revalidatePath } from "next/cache";
import { adminUpdateReviewSchema } from "@/lib/validators/review";
import {
  type AdminActionResult,
  requireAdminAction,
  zodErrorResult,
} from "./shared";

export async function updateReviewAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = adminUpdateReviewSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const d = parsed.data;
  const uniqueTags = Array.from(new Set(d.tags.map((t) => t.trim()).filter(Boolean)));

  const { error } = await auth.supabase
    .from("reviews")
    .update({
      status: d.status,
      tags: uniqueTags,
      admin_note: d.adminNote,
    })
    .eq("id", d.id);

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/degerlendirmeler");
  return { ok: true, message: "Değerlendirme güncellendi." };
}
