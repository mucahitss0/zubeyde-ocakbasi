"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { adminLoginAction, type LoginState } from "@/app/admin/giris/actions";

const initialState: LoginState = {};

export default function AdminLoginPage() {
  const [state, formAction, isPending] = useActionState(
    adminLoginAction,
    initialState,
  );

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-20">
      <div className="border border-line bg-paper p-8">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          ZÜBEYDE OCAKBAŞI
        </p>
        <h1 className="mt-2 font-serif text-3xl text-ink">Yönetim Girişi</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Yalnızca yetkili yönetici hesapları erişebilir.
        </p>

        <form action={formAction} className="mt-8 space-y-5" noValidate>
          {state.error ? (
            <div
              role="alert"
              data-testid="admin-login-error"
              className="border border-destructive bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
            >
              {state.error}
            </div>
          ) : null}

          <div className="space-y-2">
            <Label
              htmlFor="email"
              className="text-xs uppercase tracking-[0.08em]"
            >
              E-posta
            </Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="admin@zubeydeocakbasi.com"
              className="h-11 rounded-[6px] border-line bg-paper"
            />
            {state.fieldErrors?.email?.[0] ? (
              <p className="text-xs text-destructive">{state.fieldErrors.email[0]}</p>
            ) : null}
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="password"
              className="text-xs uppercase tracking-[0.08em]"
            >
              Şifre
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              className="h-11 rounded-[6px] border-line bg-paper"
            />
            {state.fieldErrors?.password?.[0] ? (
              <p className="text-xs text-destructive">
                {state.fieldErrors.password[0]}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            disabled={isPending}
            data-testid="admin-login-submit"
            className="h-11 w-full rounded-[6px] bg-ink text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
          >
            {isPending ? "Doğrulanıyor..." : "Giriş Yap"}
          </Button>
        </form>

        <div className="mt-6 border-t border-line pt-4 text-center">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.08em] text-muted-foreground hover:text-ink"
          >
            Ana Sayfaya Dön
          </Link>
        </div>
      </div>
    </div>
  );
}
