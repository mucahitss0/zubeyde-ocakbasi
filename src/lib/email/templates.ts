import { formatIstanbulDateTime } from "@/lib/hours";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function siteBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3200").replace(
    /\/+$/,
    "",
  );
}

export function newReservationEmail(params: {
  branchName: string;
  code: string;
  status: string;
  guestName: string;
  phone: string;
  partySize: number;
  reservedAt: string;
  area?: string | null;
  note?: string;
}) {
  const adminUrl = `${siteBaseUrl()}/admin/rezervasyonlar`;
  const statusLabel =
    params.status === "confirmed" ? "Otomatik Onaylandı" : "Onay Bekliyor";

  return {
    subject: `Yeni Rezervasyon (${params.code}) — ${params.guestName}, ${params.partySize} kişi`,
    html: `
      <div style="font-family: sans-serif; color: #1E344D; max-width: 560px; margin: 0 auto; padding: 24px; background: #FAFBFD; border: 1px solid #D6DFE9;">
        <p style="font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #6B6158; margin: 0;">${escapeHtml(params.branchName)}</p>
        <h2 style="margin: 8px 0 16px; color: #1E344D;">Yeni Rezervasyon Talebi</h2>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
          <tr><td style="padding: 6px 0; color: #6B6158;">Takip Kodu:</td><td style="padding: 6px 0;"><strong>${escapeHtml(params.code)}</strong> (${statusLabel})</td></tr>
          <tr><td style="padding: 6px 0; color: #6B6158;">Misafir:</td><td style="padding: 6px 0;">${escapeHtml(params.guestName)}</td></tr>
          <tr><td style="padding: 6px 0; color: #6B6158;">Telefon:</td><td style="padding: 6px 0;">${escapeHtml(params.phone)}</td></tr>
          <tr><td style="padding: 6px 0; color: #6B6158;">Tarih &amp; Saat:</td><td style="padding: 6px 0;">${escapeHtml(formatIstanbulDateTime(params.reservedAt))}</td></tr>
          <tr><td style="padding: 6px 0; color: #6B6158;">Kişi Sayısı:</td><td style="padding: 6px 0;">${params.partySize} kişi</td></tr>
          ${params.area ? `<tr><td style="padding: 6px 0; color: #6B6158;">Alan Tercihi:</td><td style="padding: 6px 0;">${escapeHtml(params.area)}</td></tr>` : ""}
          ${params.note ? `<tr><td style="padding: 6px 0; color: #6B6158;">Not:</td><td style="padding: 6px 0;">${escapeHtml(params.note)}</td></tr>` : ""}
        </table>
        <p style="margin-top: 24px;">
          <a href="${adminUrl}" style="display: inline-block; padding: 10px 18px; background: #1E344D; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 13px;">Yönetim Panelinde Gör</a>
        </p>
      </div>
    `,
  };
}

export function lowReviewEmail(params: {
  branchName: string;
  overall: number;
  tableCode?: string | null;
  comment?: string;
  guestName?: string | null;
  contact?: string | null;
}) {
  const adminUrl = `${siteBaseUrl()}/admin/degerlendirmeler`;
  return {
    subject: `Düşük Puanlı Değerlendirme (${params.overall}/5) — ${params.branchName}`,
    html: `
      <div style="font-family: sans-serif; color: #1E344D; max-width: 560px; margin: 0 auto; padding: 24px; background: #FAFBFD; border: 1px solid #D6DFE9;">
        <p style="font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #B8292F; margin: 0;">${escapeHtml(params.branchName)} · Düşük Puan Uyarısı</p>
        <h2 style="margin: 8px 0 16px; color: #1E344D;">Genel Puan: ${params.overall} / 5</h2>
        ${params.tableCode ? `<p style="font-size: 14px; margin: 4px 0;"><strong>Masa:</strong> ${escapeHtml(params.tableCode)}</p>` : ""}
        ${params.guestName ? `<p style="font-size: 14px; margin: 4px 0;"><strong>Misafir:</strong> ${escapeHtml(params.guestName)}</p>` : ""}
        ${params.contact ? `<p style="font-size: 14px; margin: 4px 0;"><strong>İletişim:</strong> ${escapeHtml(params.contact)}</p>` : ""}
        ${params.comment ? `<p style="font-size: 14px; margin: 12px 0; padding: 12px; background: #E6ECF3; border-radius: 6px;">${escapeHtml(params.comment)}</p>` : ""}
        <p style="margin-top: 24px;">
          <a href="${adminUrl}" style="display: inline-block; padding: 10px 18px; background: #1E344D; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 13px;">Değerlendirmeyi İncele</a>
        </p>
      </div>
    `,
  };
}

export function testEmail(branchName: string) {
  const adminUrl = `${siteBaseUrl()}/admin/ayarlar/bildirimler`;
  return {
    subject: `Test Bildirimi — ${branchName}`,
    html: `
      <div style="font-family: sans-serif; color: #1E344D; max-width: 560px; margin: 0 auto; padding: 24px; background: #FAFBFD; border: 1px solid #D6DFE9;">
        <p style="font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #6B6158; margin: 0;">${escapeHtml(branchName)}</p>
        <h2 style="margin: 8px 0 12px;">E-posta Bildirimleri Aktif</h2>
        <p style="font-size: 14px; line-height: 1.5;">Bu e-posta, yönetim panelindeki bildirim ayarlarını doğrulamak için gönderilmiştir.</p>
        <p style="margin-top: 20px;">
          <a href="${adminUrl}" style="display: inline-block; padding: 10px 18px; background: #1E344D; color: #ffffff; text-decoration: none; border-radius: 6px; font-size: 13px;">Ayarlara Dön</a>
        </p>
      </div>
    `,
  };
}
