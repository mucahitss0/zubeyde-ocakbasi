"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";
import { clientHash, rpcSecret } from "@/lib/server/rpc";
import { sendEmail } from "@/lib/email/send";
import { lowReviewEmail } from "@/lib/email/templates";
import { submitReviewSchema } from "@/lib/validators/review";

export type ReviewFormState = {
  error?: string;
  fieldErrors?: Record<string, string[]>;
};

export async function submitReviewAction(
  _prev: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const honeypot = String(formData.get("website") ?? "").trim();
  if (honeypot) {
    redirect("/degerlendir/tesekkurler");
  }

  const raw = {
    tableCode: String(formData.get("tableCode") ?? ""),
    overall: formData.get("overall"),
    food: formData.get("food") ?? "",
    service: formData.get("service") ?? "",
    cleanliness: formData.get("cleanliness") ?? "",
    value: formData.get("value") ?? "",
    atmosphere: formData.get("atmosphere") ?? "",
    nps: formData.get("nps") ?? "",
    comment: String(formData.get("comment") ?? ""),
    guestName: String(formData.get("guestName") ?? ""),
    contact: String(formData.get("contact") ?? ""),
    consentContact: formData.get("consentContact") === "on",
    consentKvkk: formData.get("consentKvkk") === "on",
    website: honeypot,
  };

  const parsed = submitReviewSchema.safeParse(raw);
  if (!parsed.success) {
    const flat = z.flattenError(parsed.error);
    return {
      error: "Lütfen formdaki eksik veya hatalı alanları kontrol edin.",
      fieldErrors: flat.fieldErrors as Record<string, string[]>,
    };
  }

  const supabase = createPublicClient();
  const secret = rpcSecret();
  if (!supabase || !secret) {
    return { error: "Sistem geçici olarak kullanılamıyor. Lütfen daha sonra tekrar deneyin." };
  }

  const d = parsed.data;
  const hash = await clientHash();

  try {
    const { data, error } = await supabase.rpc("submit_review", {
      p_secret: secret,
      p_client_hash: hash,
      p_table_code: d.tableCode ?? "",
      p_overall: d.overall,
      p_food: d.food ?? (null as unknown as number),
      p_service: d.service ?? (null as unknown as number),
      p_cleanliness: d.cleanliness ?? (null as unknown as number),
      p_value: d.value ?? (null as unknown as number),
      p_atmosphere: d.atmosphere ?? (null as unknown as number),
      p_nps: d.nps ?? (null as unknown as number),
      p_comment: d.comment,
      p_guest_name: d.guestName ?? "",
      p_contact: d.contact ?? "",
      p_consent_kvkk: true,
      p_consent_contact: d.consentContact,
    });

    if (error) {
      return { error: "Değerlendirme kaydedilemedi. Lütfen tekrar deneyin." };
    }

    const res = data as { ok: boolean; error?: string } | null;
    if (!res || !res.ok) {
      if (res?.error === "rate_limited") {
        return {
          error:
            "Yakın zamanda bir değerlendirme gönderdiniz. İlginiz için teşekkür ederiz.",
        };
      }
      return { error: "Değerlendirme bilgileri doğrulanamadı." };
    }
  } catch {
    return { error: "Beklenmeyen bir hata oluştu." };
  }

  after(async () => {
    try {
      const { data: nsData } = await supabase.rpc("get_notification_settings", {
        p_secret: secret,
      });
      const ns = nsData as {
        branch_name?: string;
        recipients?: string[];
        notify_low_review?: boolean;
        low_review_threshold?: number;
      } | null;

      const threshold = ns?.low_review_threshold ?? 2;
      if (
        ns?.notify_low_review &&
        d.overall <= threshold &&
        Array.isArray(ns.recipients) &&
        ns.recipients.length > 0
      ) {
        const mail = lowReviewEmail({
          branchName: ns.branch_name || "Zübeyde Ocakbaşı",
          overall: d.overall,
          tableCode: d.tableCode,
          comment: d.comment,
          guestName: d.guestName,
          contact: d.consentContact ? d.contact : null,
        });
        await sendEmail({
          to: ns.recipients,
          subject: mail.subject,
          html: mail.html,
        });
      }
    } catch {
      // Never fail review submission on notification error
    }
  });

  redirect(`/degerlendir/tesekkurler?puan=${d.overall}`);
}
