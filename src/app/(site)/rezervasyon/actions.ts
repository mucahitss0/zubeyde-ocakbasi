"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";
import { getPrimaryBranch } from "@/lib/queries/site";
import { getIsoDowForDate, parseWeeklyHours, toReservedAt } from "@/lib/hours";
import { clientHash, rpcSecret } from "@/lib/server/rpc";
import { sendEmail } from "@/lib/email/send";
import { newReservationEmail } from "@/lib/email/templates";
import { createReservationSchema } from "@/lib/validators/reservation";

export type ReservationFormState = {
  ok?: boolean;
  fakeSuccess?: boolean;
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

const ERROR_MESSAGES: Record<string, string> = {
  reservations_disabled:
    "Online rezervasyon şu anda kapalıdır. Lütfen telefonla arayın.",
  closed_day: "Seçtiğiniz tarih özel kapalı gün olarak işaretlenmiştir.",
  outside_hours: "Seçtiğiniz saat çalışma saatleri dışındadır.",
  too_soon: "Seçtiğiniz saat için en az birkaç saat önceden talep oluşturulmalıdır.",
  too_far: "Seçtiğiniz tarih online rezervasyon aralığının dışındadır.",
  party_too_large:
    "Kişi sayısı online rezervasyon sınırını aşıyor. Lütfen telefonla arayın.",
  slot_full: "Seçtiğiniz saat dilimi doludur. Lütfen başka bir saat seçin.",
  rate_limited:
    "Kısa sürede çok fazla talep gönderdiniz. Lütfen daha sonra tekrar deneyin.",
  invalid_input: "Lütfen form alanlarını kontrol edin.",
};

export async function createReservationAction(
  _prev: ReservationFormState,
  formData: FormData,
): Promise<ReservationFormState> {
  const honeypot = String(formData.get("website") ?? "").trim();
  if (honeypot) {
    return { ok: true, fakeSuccess: true };
  }

  const raw = {
    guestName: String(formData.get("guestName") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    email: String(formData.get("email") ?? ""),
    partySize: formData.get("partySize"),
    date: String(formData.get("date") ?? ""),
    time: String(formData.get("time") ?? ""),
    area: String(formData.get("area") ?? ""),
    note: String(formData.get("note") ?? ""),
    consentKvkk: formData.get("consentKvkk") === "on",
    website: honeypot,
  };

  const parsed = createReservationSchema.safeParse(raw);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return {
      error: "Lütfen formdaki hataları düzeltin.",
      fieldErrors: flat.fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = createPublicClient();
  const secret = rpcSecret();
  if (!supabase || !secret) {
    return { error: "Sistem geçici olarak kullanılamıyor. Lütfen telefonla arayın." };
  }

  const branchRes = await getPrimaryBranch();
  const branch = branchRes.ok ? branchRes.data : null;
  if (!branch) {
    return { error: "Şube bilgileri okunamadı. Lütfen telefonla arayın." };
  }

  const d = parsed.data;
  const hours = parseWeeklyHours(branch.opening_hours);
  const dow = getIsoDowForDate(d.date);
  const openTime = hours[dow]?.open || "12:00";
  const reservedAt = toReservedAt(d.date, d.time, openTime);
  const hash = await clientHash();

  let rpcCode: string | null = null;
  let rpcStatus: string = "pending";

  try {
    const { data, error } = await supabase.rpc("create_reservation", {
      p_secret: secret,
      p_client_hash: hash,
      p_guest_name: d.guestName,
      p_phone: d.phone,
      p_email: d.email ?? null,
      p_party_size: d.partySize,
      p_reserved_at: reservedAt,
      p_area: d.area ?? null,
      p_note: d.note,
      p_consent: true,
    });

    if (error) {
      return { error: "Rezervasyon talebi kaydedilemedi. Lütfen tekrar deneyin." };
    }

    const res = data as { ok: boolean; error?: string; code?: string; status?: string } | null;
    if (!res || !res.ok || !res.code) {
      const code = res?.error || "invalid_input";
      return { error: ERROR_MESSAGES[code] || ERROR_MESSAGES.invalid_input };
    }

    rpcCode = res.code;
    rpcStatus = res.status || "pending";
  } catch {
    return { error: "Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin." };
  }

  const createdCode = rpcCode;
  after(async () => {
    try {
      const { data: nsData } = await supabase.rpc("get_notification_settings", {
        p_secret: secret,
      });
      const ns = nsData as {
        branch_name?: string;
        recipients?: string[];
        notify_new_reservation?: boolean;
      } | null;

      if (
        ns?.notify_new_reservation &&
        Array.isArray(ns.recipients) &&
        ns.recipients.length > 0
      ) {
        const mail = newReservationEmail({
          branchName: ns.branch_name || branch.name,
          code: createdCode,
          status: rpcStatus,
          guestName: d.guestName,
          phone: d.phone,
          partySize: d.partySize,
          reservedAt,
          area: d.area,
          note: d.note,
        });
        await sendEmail({
          to: ns.recipients,
          subject: mail.subject,
          html: mail.html,
        });
      }
    } catch {
      // Email notification failures never impact guest confirmation
    }
  });

  redirect(`/rezervasyon/durum/${createdCode}`);
}
