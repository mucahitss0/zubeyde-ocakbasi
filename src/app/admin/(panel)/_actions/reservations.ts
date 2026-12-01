"use server";

import { randomInt } from "node:crypto";
import { revalidatePath } from "next/cache";
import {
  adminCreateReservationSchema,
  adminUpdateReservationSchema,
} from "@/lib/validators/reservation";
import {
  type AdminActionResult,
  getPrimaryBranchId,
  requireAdminAction,
  zodErrorResult,
} from "./shared";

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function makeCode(): string {
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += CODE_ALPHABET[randomInt(0, CODE_ALPHABET.length)];
  }
  return code;
}

export async function updateReservationStatusAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = adminUpdateReservationSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const d = parsed.data;
  const updatePayload: {
    status: string;
    admin_note?: string;
    confirmed_at?: string;
  } = {
    status: d.status,
  };
  if (d.adminNote !== undefined) {
    updatePayload.admin_note = d.adminNote;
  }
  if (d.status === "confirmed") {
    updatePayload.confirmed_at = new Date().toISOString();
  }

  const { error } = await auth.supabase
    .from("reservations")
    .update(updatePayload)
    .eq("id", d.id);

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/rezervasyonlar");
  return { ok: true, message: "Rezervasyon güncellendi." };
}

export async function adminCreateReservationAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = adminCreateReservationSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const branchId = await getPrimaryBranchId(auth.supabase);
  if (!branchId) {
    return { ok: false, message: "Birincil şube bulunamadı." };
  }

  const d = parsed.data;
  const reservedAt = `${d.date}T${d.time}:00+03:00`;

  let code = makeCode();
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data: existing } = await auth.supabase
      .from("reservations")
      .select("id")
      .eq("code", code)
      .maybeSingle();
    if (!existing) break;
    code = makeCode();
  }

  const { error } = await auth.supabase.from("reservations").insert({
    branch_id: branchId,
    code,
    guest_name: d.guestName,
    phone: d.phone,
    email: d.email,
    party_size: d.partySize,
    reserved_at: reservedAt,
    area: d.area,
    note: d.note,
    source: d.source,
    status: d.status,
    consent_kvkk: true,
    confirmed_at: d.status === "confirmed" ? new Date().toISOString() : null,
  });

  if (error) {
    return { ok: false, message: error.message };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/rezervasyonlar");
  return { ok: true, message: `Rezervasyon (${code}) oluşturuldu.` };
}
