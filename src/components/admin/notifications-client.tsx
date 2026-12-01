"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { MailCheck, MailWarning, Plus, Send, Trash2 } from "lucide-react";
import type { NotificationSettingsRow } from "@/types/app";
import {
  sendTestEmailAction,
  updateNotificationSettingsAction,
} from "@/app/admin/(panel)/_actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function NotificationsClient({
  branchId,
  settings,
  resendActive,
}: {
  branchId: string;
  settings: NotificationSettingsRow | null;
  resendActive: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [recipients, setRecipients] = useState<string[]>(
    settings?.recipients ?? [],
  );
  const [newEmail, setNewEmail] = useState("");
  const [notifyNewRes, setNotifyNewRes] = useState(
    settings?.notify_new_reservation ?? true,
  );
  const [notifyLowRev, setNotifyLowRev] = useState(
    settings?.notify_low_review ?? true,
  );
  const [threshold, setThreshold] = useState(
    String(settings?.low_review_threshold ?? 2),
  );

  function addRecipient() {
    const clean = newEmail.trim().toLowerCase();
    if (!clean) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      toast.error("Geçerli bir e-posta adresi girin.");
      return;
    }
    if (recipients.includes(clean)) {
      toast.error("Bu e-posta zaten listede.");
      return;
    }
    if (recipients.length >= 5) {
      toast.error("En fazla 5 alıcı e-posta eklenebilir.");
      return;
    }
    setRecipients([...recipients, clean]);
    setNewEmail("");
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateNotificationSettingsAction({
        branchId,
        recipients,
        notifyNewReservation: notifyNewRes,
        notifyLowReview: notifyLowRev,
        lowReviewThreshold: Number(threshold),
      });
      if (!res.ok) {
        toast.error(res.message || "Ayarlar kaydedilemedi.");
        return;
      }
      toast.success(res.message);
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          E-posta Uyarıları
        </p>
        <h1 className="mt-1 font-serif text-3xl text-ink">
          Bildirim Ayarları
        </h1>
      </div>

      {/* Resend Status */}
      <div className="flex items-start gap-3 rounded-[6px] border border-line bg-paper p-5">
        {resendActive ? (
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" />
        ) : (
          <MailWarning className="mt-0.5 h-5 w-5 shrink-0 text-brand" />
        )}
        <div className="flex-1 text-sm">
          <p className="font-medium text-ink">
            E-posta Servisi Durumu:{" "}
            <span className={resendActive ? "text-emerald-700" : "text-brand"}>
              {resendActive ? "Aktif (Resend)" : "Kurulmadı"}
            </span>
          </p>
          <p className="mt-1 text-muted-foreground">
            {resendActive
              ? "Yeni rezervasyonlar ve düşük puanlı değerlendirmeler aşağıdaki adreslere otomatik gönderilir."
              : "Bildirimlerin e-posta ile iletilmesi için Vercel / .env.local ortam değişkenlerine RESEND_API_KEY ve RESEND_FROM ekleyin."}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              const res = await sendTestEmailAction();
              if (!res.ok) toast.error(res.message);
              else toast.success(res.message);
            })
          }
          className="min-h-[40px] gap-1.5"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Test Gönder</span>
        </Button>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-[6px] border border-line bg-paper p-6"
      >
        <div className="space-y-3">
          <Label>Alıcı E-posta Adresleri (En fazla 5)</Label>
          <div className="flex flex-wrap gap-2">
            <Input
              type="email"
              placeholder="ornek@zubeydeocakbasi.com"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addRecipient();
                }
              }}
              className="max-w-sm"
            />
            <Button
              type="button"
              variant="outline"
              onClick={addRecipient}
              className="gap-1.5"
            >
              <Plus className="h-4 w-4" />
              <span>Ekle</span>
            </Button>
          </div>

          {recipients.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Henüz alıcı eklenmedi.
            </p>
          ) : (
            <ul className="divide-y divide-line rounded-[6px] border border-line">
              {recipients.map((email) => (
                <li
                  key={email}
                  className="flex items-center justify-between px-3 py-2 text-sm"
                >
                  <span>{email}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setRecipients(recipients.filter((e) => e !== email))
                    }
                    className="text-brand hover:opacity-75"
                    aria-label={`${email} sil`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-4 border-t border-line pt-4">
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <Switch
              checked={notifyNewRes}
              onCheckedChange={setNotifyNewRes}
            />
            <span>Yeni web rezervasyon talebi geldiğinde e-posta gönder</span>
          </label>

          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <Switch
              checked={notifyLowRev}
              onCheckedChange={setNotifyLowRev}
            />
            <span>Düşük puanlı müşteri değerlendirmesi geldiğinde uyar</span>
          </label>

          <div className="max-w-xs space-y-1.5">
            <Label htmlFor="n-thresh">Düşük Puan Eşiği (bu puan ve altı)</Label>
            <select
              id="n-thresh"
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="h-9 w-full rounded-[6px] border border-input bg-paper px-3 text-sm"
            >
              <option value="1">1 puan</option>
              <option value="2">2 puan ve altı</option>
              <option value="3">3 puan ve altı</option>
              <option value="4">4 puan ve altı</option>
            </select>
          </div>
        </div>

        <Button
          type="submit"
          disabled={isPending}
          data-testid="save-notifications-btn"
          className="min-h-[44px] rounded-[6px] bg-brand px-8 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
        >
          {isPending ? "Kaydediliyor..." : "Bildirim Ayarlarını Kaydet"}
        </Button>
      </form>
    </div>
  );
}
