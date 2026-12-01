"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  changeEmailAction,
  changePasswordAction,
} from "@/app/admin/(panel)/_actions/account";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function AccountClient({ currentEmail }: { currentEmail: string }) {
  const [isPending, startTransition] = useTransition();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newEmail, setNewEmail] = useState(currentEmail);

  function handlePassword(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await changePasswordAction({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (!res.ok) {
        toast.error(res.message || "Şifre değiştirilemedi.");
        return;
      }
      toast.success(res.message);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    });
  }

  function handleEmail(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await changeEmailAction({ newEmail });
      if (!res.ok) {
        toast.error(res.message || "E-posta güncellenemedi.");
        return;
      }
      toast.success(res.message);
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Güvenlik
        </p>
        <h1 className="mt-1 font-serif text-3xl text-ink">Hesap Ayarları</h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <form
          onSubmit={handlePassword}
          className="space-y-4 rounded-[6px] border border-line bg-paper p-6"
        >
          <h2 className="font-serif text-xl text-ink">Şifre Değiştir</h2>
          <div className="space-y-1.5">
            <Label htmlFor="cur-pw">Mevcut Şifre</Label>
            <Input
              id="cur-pw"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="new-pw">Yeni Şifre (en az 8 karakter)</Label>
            <Input
              id="new-pw"
              type="password"
              required
              minLength={8}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="cnf-pw">Yeni Şifre (Tekrar)</Label>
            <Input
              id="cnf-pw"
              type="password"
              required
              minLength={8}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            disabled={isPending}
            className="min-h-[44px] rounded-[6px] bg-ink px-6 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
          >
            Şifreyi Güncelle
          </Button>
        </form>

        <form
          onSubmit={handleEmail}
          className="space-y-4 rounded-[6px] border border-line bg-paper p-6"
        >
          <h2 className="font-serif text-xl text-ink">
            Giriş E-postasını Değiştir
          </h2>
          <p className="text-sm text-muted-foreground">
            Yeni e-posta adresinize doğrulama bağlantısı gönderilir. Onaylanana
            kadar mevcut adresiniz geçerli kalır.
          </p>
          <div className="space-y-1.5">
            <Label htmlFor="new-email">Giriş E-postası</Label>
            <Input
              id="new-email"
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            disabled={isPending}
            className="min-h-[44px] rounded-[6px] bg-ink px-6 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
          >
            Doğrulama Bağlantısı Gönder
          </Button>
        </form>
      </div>
    </div>
  );
}
