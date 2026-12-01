"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import { Phone, MessageCircle, CheckCircle2 } from "lucide-react";
import type { BranchRow, ClosedDayRow } from "@/types/app";
import {
  addDaysISO,
  getIstanbulParts,
  getSlotsForBusinessDay,
} from "@/lib/hours";
import { formatPhoneTR, telHref, waLink } from "@/lib/phone";
import {
  createReservationAction,
  type ReservationFormState,
} from "@/app/(site)/rezervasyon/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initialState: ReservationFormState = {};

export function ReservationForm({
  branch,
  closedDays,
  nowISO,
}: {
  branch: BranchRow;
  closedDays: ClosedDayRow[];
  nowISO: string;
}) {
  const [state, formAction, isPending] = useActionState(
    createReservationAction,
    initialState,
  );

  const nowDate = useMemo(() => new Date(nowISO), [nowISO]);
  const { dateISO: todayISO } = useMemo(
    () => getIstanbulParts(nowDate),
    [nowDate],
  );
  const maxDateISO = useMemo(
    () => addDaysISO(todayISO, branch.max_days_ahead),
    [todayISO, branch.max_days_ahead],
  );

  const [date, setDate] = useState(todayISO);
  const [partySize, setPartySize] = useState("2");

  const slots = useMemo(
    () => getSlotsForBusinessDay(branch, date, closedDays, nowDate),
    [branch, date, closedDays, nowDate],
  );

  const [selectedTime, setSelectedTime] = useState<string>("");
  const activeTime = slots.some((s) => s.time === selectedTime)
    ? selectedTime
    : (slots[0]?.time ?? "");

  const isClosedDay = closedDays.some((c) => c.day === date);
  const partyNum = Number(partySize) || 2;
  const isOverLimit = partyNum > branch.max_party_online;

  if (!branch.reservations_enabled) {
    return (
      <div className="rounded-[6px] border border-line bg-paper p-8">
        <h2 className="font-serif text-2xl text-ink">
          Online rezervasyon şu anda kapalı
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Masa ayırtmak için telefon veya WhatsApp üzerinden bizimle doğrudan iletişime geçebilirsiniz.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {branch.phone ? (
            <a
              href={telHref(branch.phone)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] bg-brand px-6 text-xs uppercase tracking-[0.08em] text-white"
            >
              <Phone className="h-4 w-4" />
              <span>{formatPhoneTR(branch.phone)}</span>
            </a>
          ) : null}
          {branch.whatsapp ? (
            <a
              href={waLink(branch.whatsapp)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-ink px-6 text-xs uppercase tracking-[0.08em] text-ink"
            >
              <MessageCircle className="h-4 w-4" />
              <span>WhatsApp</span>
            </a>
          ) : null}
        </div>
      </div>
    );
  }

  if (state.fakeSuccess) {
    return (
      <div className="rounded-[6px] border border-line bg-paper p-8 text-center">
        <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-700" />
        <h2 className="mt-3 font-serif text-2xl text-ink">Talebiniz alındı</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Teşekkür ederiz.
        </p>
      </div>
    );
  }

  return (
    <form
      action={formAction}
      noValidate
      className="space-y-6 rounded-[6px] border border-line bg-paper p-6 md:p-8"
    >
      {/* Honeypot */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="res-website">Web sitesi</label>
        <input
          id="res-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {state.error ? (
        <div
          role="alert"
          data-testid="reservation-error"
          className="rounded-[6px] border border-destructive bg-destructive/5 px-4 py-3 text-sm text-destructive"
        >
          {state.error}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="res-date">Tarih</Label>
          <Input
            id="res-date"
            name="date"
            type="date"
            min={todayISO}
            max={maxDateISO}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="h-11"
          />
          {state.fieldErrors?.date?.[0] ? (
            <p className="text-xs text-destructive">{state.fieldErrors.date[0]}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="res-time">Saat</Label>
          <select
            id="res-time"
            name="time"
            value={activeTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            disabled={slots.length === 0}
            className="h-11 w-full rounded-[6px] border border-input bg-paper px-3 text-sm tabular-nums disabled:opacity-50"
          >
            {slots.length === 0 ? (
              <option value="">Uygun saat yok</option>
            ) : (
              slots.map((s) => (
                <option key={s.time} value={s.time}>
                  {s.label}
                </option>
              ))
            )}
          </select>
          {isClosedDay ? (
            <p className="text-xs text-destructive">
              Seçili tarih özel kapalı gündür.
            </p>
          ) : slots.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Bu tarih için uygun saat kalmadı; başka bir gün seçebilirsiniz.
            </p>
          ) : null}
          {state.fieldErrors?.time?.[0] ? (
            <p className="text-xs text-destructive">{state.fieldErrors.time[0]}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="res-party">Kişi Sayısı</Label>
          <Input
            id="res-party"
            name="partySize"
            type="number"
            min={1}
            max={50}
            value={partySize}
            onChange={(e) => setPartySize(e.target.value)}
            className="h-11"
          />
          {state.fieldErrors?.partySize?.[0] ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.partySize[0]}
            </p>
          ) : null}
        </div>
      </div>

      {isOverLimit ? (
        <div
          data-testid="party-limit-warning"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-brand/40 bg-stone p-4 text-sm"
        >
          <p className="text-ink">
            {branch.max_party_online} kişi üzeri kalabalık gruplar için lütfen telefonla iletişime geçin.
          </p>
          {branch.phone ? (
            <a
              href={telHref(branch.phone)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[6px] bg-brand px-4 text-xs uppercase tracking-[0.08em] text-white"
            >
              <Phone className="h-3.5 w-3.5" />
              <span>{formatPhoneTR(branch.phone)}</span>
            </a>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="res-name">Ad Soyad</Label>
          <Input
            id="res-name"
            name="guestName"
            required
            placeholder="Ahmet Yılmaz"
            className="h-11"
          />
          {state.fieldErrors?.guestName?.[0] ? (
            <p className="text-xs text-destructive">
              {state.fieldErrors.guestName[0]}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="res-phone">Cep Telefonu</Label>
          <Input
            id="res-phone"
            name="phone"
            type="tel"
            required
            placeholder="05XX XXX XX XX"
            className="h-11"
          />
          {state.fieldErrors?.phone?.[0] ? (
            <p className="text-xs text-destructive">{state.fieldErrors.phone[0]}</p>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="res-area">Alan Tercihi</Label>
          <select
            id="res-area"
            name="area"
            defaultValue={branch.areas[0] ?? "Salon"}
            className="h-11 w-full rounded-[6px] border border-input bg-paper px-3 text-sm"
          >
            {branch.areas.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="res-email">E-posta (İsteğe Bağlı)</Label>
          <Input
            id="res-email"
            name="email"
            type="email"
            placeholder="ornek@eposta.com"
            className="h-11"
          />
          {state.fieldErrors?.email?.[0] ? (
            <p className="text-xs text-destructive">{state.fieldErrors.email[0]}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="res-note">Notunuz (İsteğe Bağlı)</Label>
        <Textarea
          id="res-note"
          name="note"
          rows={3}
          maxLength={500}
          placeholder="Özel gün, mama sandalyesi veya masa tercihiniz..."
        />
      </div>

      <div className="space-y-1.5">
        <label className="flex min-h-[44px] cursor-pointer items-start gap-3 text-sm text-ink">
          <input
            type="checkbox"
            name="consentKvkk"
            data-testid="res-kvkk"
            className="mt-1 h-4 w-4 accent-brand"
          />
          <span>
            <Link
              href="/kvkk"
              target="_blank"
              className="underline hover:text-brand"
            >
              KVKK Aydınlatma Metni
            </Link>
            &apos;ni okudum, rezervasyon talebimin değerlendirilmesi amacıyla kişisel verilerimin işlenmesini onaylıyorum.
          </span>
        </label>
        {state.fieldErrors?.consentKvkk?.[0] ? (
          <p className="text-xs text-destructive">
            {state.fieldErrors.consentKvkk[0]}
          </p>
        ) : null}
      </div>

      <Button
        type="submit"
        disabled={isPending || slots.length === 0 || isOverLimit}
        data-testid="res-submit"
        className="min-h-[48px] w-full rounded-[6px] bg-brand text-xs font-medium uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863] sm:w-auto sm:px-10"
      >
        {isPending
          ? "Gönderiliyor..."
          : branch.auto_confirm
            ? "Rezervasyonu Oluştur"
            : "Rezervasyon Talebi Gönder"}
      </Button>
    </form>
  );
}
