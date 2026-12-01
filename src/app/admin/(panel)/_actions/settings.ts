"use server";

import { revalidatePath, updateTag } from "next/cache";
import { isResendConfigured, sendEmail } from "@/lib/email/send";
import { testEmail } from "@/lib/email/templates";
import {
  updateBrandAssetSchema,
  updateSiteContentSchema,
} from "@/lib/validators/content";
import {
  addClosedDaySchema,
  updateBranchSchema,
  updateNotificationSettingsSchema,
} from "@/lib/validators/settings";
import {
  type AdminActionResult,
  getPrimaryBranchId,
  requireAdminAction,
  zodErrorResult,
} from "./shared";

export async function updateSiteContentAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = updateSiteContentSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const d = parsed.data;
  const { error } = await auth.supabase
    .from("site_settings")
    .update({
      brand_name: d.brandName,
      slogan: d.slogan,
      hero_title: d.heroTitle,
      hero_subtitle: d.heroSubtitle,
      about_short: d.aboutShort,
      about_body: d.aboutBody,
      contact_email: d.contactEmail,
      instagram_url: d.instagramUrl,
      facebook_url: d.facebookUrl,
      tiktok_url: d.tiktokUrl,
      google_review_url: d.googleReviewUrl,
      seo_description: d.seoDescription,
      kvkk_text: d.kvkkText,
    })
    .eq("id", 1);

  if (error) return { ok: false, message: error.message };

  updateTag("site");
  revalidatePath("/admin/ayarlar/icerik");
  return { ok: true, message: "Site içerikleri güncellendi." };
}

export async function updateBrandAssetAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = updateBrandAssetSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const { kind, path } = parsed.data;

  const { data: current } = await auth.supabase
    .from("site_settings")
    .select("logo_path, favicon_path")
    .eq("id", 1)
    .maybeSingle();

  const oldPath = kind === "logo" ? current?.logo_path : current?.favicon_path;
  if (oldPath && oldPath !== path) {
    await auth.supabase.storage.from("brand").remove([oldPath]);
  }

  const updateData =
    kind === "logo" ? { logo_path: path } : { favicon_path: path };

  const { error } = await auth.supabase
    .from("site_settings")
    .update(updateData)
    .eq("id", 1);

  if (error) return { ok: false, message: error.message };

  updateTag("site");
  revalidatePath("/admin/ayarlar/icerik");
  return {
    ok: true,
    message:
      kind === "logo"
        ? path
          ? "Logo güncellendi."
          : "Logo kaldırıldı."
        : path
          ? "Favicon güncellendi."
          : "Favicon kaldırıldı.",
  };
}

export async function updateBranchAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = updateBranchSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const d = parsed.data;
  const { error } = await auth.supabase
    .from("branches")
    .update({
      name: d.name,
      address: d.address,
      district: d.district,
      city: d.city,
      phone: d.phone,
      whatsapp: d.whatsapp,
      maps_embed_url: d.mapsEmbedUrl,
      maps_link: d.mapsLink,
      opening_hours: d.openingHours,
      reservations_enabled: d.reservationsEnabled,
      slot_minutes: d.slotMinutes,
      lead_minutes: d.leadMinutes,
      max_days_ahead: d.maxDaysAhead,
      max_party_online: d.maxPartyOnline,
      last_seating_minutes: d.lastSeatingMinutes,
      max_covers_per_slot: d.maxCoversPerSlot,
      auto_confirm: d.autoConfirm,
      areas: d.areas,
    })
    .eq("id", d.branchId);

  if (error) return { ok: false, message: error.message };

  updateTag("branch");
  revalidatePath("/admin/ayarlar/sube");
  return { ok: true, message: "Şube, saat ve rezervasyon ayarları kaydedildi." };
}

export async function addClosedDayAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = addClosedDaySchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const d = parsed.data;
  const { error } = await auth.supabase.from("closed_days").upsert(
    {
      branch_id: d.branchId,
      day: d.day,
      reason: d.reason,
    },
    { onConflict: "branch_id,day" },
  );

  if (error) return { ok: false, message: error.message };

  updateTag("branch");
  revalidatePath("/admin/ayarlar/sube");
  return { ok: true, message: "Kapalı gün eklendi." };
}

export async function deleteClosedDayAction(
  id: string,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const { error } = await auth.supabase
    .from("closed_days")
    .delete()
    .eq("id", id);

  if (error) return { ok: false, message: error.message };

  updateTag("branch");
  revalidatePath("/admin/ayarlar/sube");
  return { ok: true, message: "Kapalı gün kaldırıldı." };
}

export async function updateNotificationSettingsAction(
  input: unknown,
): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  const parsed = updateNotificationSettingsSchema.safeParse(input);
  if (!parsed.success) return zodErrorResult(parsed.error);

  const d = parsed.data;
  const uniqueRecipients = Array.from(
    new Set(d.recipients.map((e) => e.trim().toLowerCase()).filter(Boolean)),
  );

  const { error } = await auth.supabase.from("notification_settings").upsert({
    branch_id: d.branchId,
    recipients: uniqueRecipients,
    notify_new_reservation: d.notifyNewReservation,
    notify_low_review: d.notifyLowReview,
    low_review_threshold: d.lowReviewThreshold,
  });

  if (error) return { ok: false, message: error.message };

  revalidatePath("/admin/ayarlar/bildirimler");
  return { ok: true, message: "Bildirim ayarları kaydedildi." };
}

export async function sendTestEmailAction(): Promise<AdminActionResult> {
  const auth = await requireAdminAction();
  if (!auth.ok) return auth.result;

  if (!isResendConfigured()) {
    return {
      ok: false,
      message:
        "E-posta servisi henüz kurulmadı (RESEND_API_KEY ve RESEND_FROM ortam değişkenleri eksik).",
    };
  }

  const branchId = await getPrimaryBranchId(auth.supabase);
  if (!branchId) {
    return { ok: false, message: "Birincil şube bulunamadı." };
  }

  const [{ data: ns }, { data: branch }] = await Promise.all([
    auth.supabase
      .from("notification_settings")
      .select("recipients")
      .eq("branch_id", branchId)
      .maybeSingle(),
    auth.supabase
      .from("branches")
      .select("name")
      .eq("id", branchId)
      .maybeSingle(),
  ]);

  const recipients = ns?.recipients ?? [];
  if (recipients.length === 0) {
    return {
      ok: false,
      message: "Önce en az bir alıcı e-posta adresi ekleyin ve kaydedin.",
    };
  }

  const mail = testEmail(branch?.name || "Zübeyde Ocakbaşı");
  const res = await sendEmail({
    to: recipients,
    subject: mail.subject,
    html: mail.html,
  });

  if (!res.ok) {
    return { ok: false, message: res.error || "Test e-postası gönderilemedi." };
  }

  return {
    ok: true,
    message: `Test e-postası ${recipients.length} adrese gönderildi.`,
  };
}
