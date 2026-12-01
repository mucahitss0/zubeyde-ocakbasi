"use server";

import { revalidatePath, updateTag } from "next/cache";
import { upsertTableSchema } from "@/lib/validators/tables";
import {
  type AdminActionResult,
  getPrimaryBranchId,
  requireAdminAction,
  zodErrorResult,
} from "./shared";

export async function upsertTableAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = upsertTableSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const d = parsed.data;
  if (d.id) {
    const { error } = await auth.supabase
      .from("restaurant_tables")
      .update({
        code: d.code,
        label: d.label,
        area: d.area,
        is_active: d.isActive,
        sort_order: d.sortOrder,
      })
      .eq("id", d.id);

    if (error) return { ok: false, message: error.message };
  } else {
    const branchId = await getPrimaryBranchId(auth.supabase);
    if (!branchId) {
      return { ok: false, message: "Birincil şube bulunamadı." };
    }
    const { error } = await auth.supabase.from("restaurant_tables").insert({
      branch_id: branchId,
      code: d.code,
      label: d.label,
      area: d.area,
      is_active: d.isActive,
      sort_order: d.sortOrder,
    });
    if (error) return { ok: false, message: error.message };
  }

  updateTag("branch");
  revalidatePath("/admin/qr");
  return { ok: true, message: "Masa kaydedildi." };
}

export async function deleteTableAction(
  id: string,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const { error } = await auth.supabase
    .from("restaurant_tables")
    .delete()
    .eq("id", id);

  if (error) {
    return { ok: false, message: error.message };
  }

  updateTag("branch");
  revalidatePath("/admin/qr");
  return { ok: true, message: "Masa silindi." };
}
