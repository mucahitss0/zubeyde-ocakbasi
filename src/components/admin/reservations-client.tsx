"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  MessageCircle,
  Plus,
  Check,
  X,
  UserCheck,
  UserX,
  Ban,
} from "lucide-react";
import type { BranchRow, ReservationRow } from "@/types/app";
import {
  adminCreateReservationAction,
  updateReservationStatusAction,
} from "@/app/admin/(panel)/_actions/reservations";
import {
  formatIstanbulDate,
  formatIstanbulTime,
  getIstanbulParts,
} from "@/lib/hours";
import { formatPhoneTR, waLink } from "@/lib/phone";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

const STATUS_META: Record<string, { label: string; cls: string }> = {
  pending: { label: "Onay Bekliyor", cls: "border-brand text-brand" },
  confirmed: { label: "Onaylandı", cls: "border-ink bg-ink text-paper" },
  rejected: { label: "Reddedildi", cls: "border-line text-muted-foreground" },
  cancelled: { label: "İptal", cls: "border-line text-muted-foreground" },
  completed: { label: "Geldi", cls: "border-emerald-700 text-emerald-800" },
  no_show: { label: "Gelmedi", cls: "border-amber-700 text-amber-800" },
};

const SOURCE_LABELS: Record<string, string> = {
  web: "Web",
  phone: "Telefon",
  walk_in: "Kapıdan",
  admin: "Yönetim",
};

export function ReservationsClient({
  reservations,
  branch,
}: {
  reservations: ReservationRow[];
  branch: BranchRow | null;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { dateISO: todayISO } = getIstanbulParts();

  const [filterDate, setFilterDate] = useState<string>(todayISO);
  const [showAllDates, setShowAllDates] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [noteEdits, setNoteEdits] = useState<Record<string, string>>({});

  // New reservation dialog
  const [newOpen, setNewOpen] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [partySize, setPartySize] = useState("4");
  const [date, setDate] = useState(todayISO);
  const [time, setTime] = useState("19:30");
  const [area, setArea] = useState(branch?.areas?.[0] ?? "Salon");
  const [source, setSource] = useState<"phone" | "walk_in" | "admin">("phone");
  const [note, setNote] = useState("");

  const filtered = reservations.filter((r) => {
    if (!showAllDates && filterDate) {
      const rDate = new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Europe/Istanbul",
      }).format(new Date(r.reserved_at));
      if (rDate !== filterDate) return false;
    }
    if (filterStatus !== "all" && r.status !== filterStatus) {
      return false;
    }
    return true;
  });

  const activeCovers = filtered
    .filter((r) => r.status === "pending" || r.status === "confirmed" || r.status === "completed")
    .reduce((sum, r) => sum + r.party_size, 0);

  function handleStatus(id: string, status: string) {
    startTransition(async () => {
      const res = await updateReservationStatusAction({
        id,
        status,
        adminNote: noteEdits[id],
      });
      if (!res.ok) {
        toast.error(res.message || "Güncellenemedi.");
        return;
      }
      toast.success(res.message || "Güncellendi.");
      router.refresh();
    });
  }

  function handleSaveNote(id: string, currentStatus: string) {
    startTransition(async () => {
      const res = await updateReservationStatusAction({
        id,
        status: currentStatus,
        adminNote: noteEdits[id] ?? "",
      });
      if (!res.ok) {
        toast.error(res.message || "Not kaydedilemedi.");
        return;
      }
      toast.success("Yönetici notu kaydedildi.");
      router.refresh();
    });
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await adminCreateReservationAction({
        guestName,
        phone,
        partySize: Number(partySize),
        date,
        time,
        area,
        note,
        source,
        status: "confirmed",
      });
      if (!res.ok) {
        toast.error(res.message || "Rezervasyon oluşturulamadı.");
        return;
      }
      toast.success(res.message);
      setNewOpen(false);
      setGuestName("");
      setPhone("");
      setNote("");
      router.refresh();
    });
  }

  function buildWhatsAppHref(r: ReservationRow): string {
    const dateStr = formatIstanbulDate(r.reserved_at);
    const timeStr = formatIstanbulTime(r.reserved_at);
    const branchName = branch?.name || "Zübeyde Ocakbaşı";
    const text =
      r.status === "rejected" || r.status === "cancelled"
        ? `Merhaba ${r.guest_name}, ${branchName}'ndaki ${dateStr} ${timeStr} tarihli rezervasyon talebiniz için maalesef uygunluk sağlanamamıştır. Farklı bir saat için bize ulaşabilirsiniz.`
        : `Merhaba ${r.guest_name}, ${branchName}'ndaki ${dateStr} ${timeStr} için ${r.party_size} kişilik rezervasyonunuz onaylanmıştır. Takip kodunuz: ${r.code}`;
    return waLink(r.phone, text);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
            Talep &amp; Masa Takibi
          </p>
          <h1 className="mt-1 font-serif text-3xl text-ink">Rezervasyonlar</h1>
        </div>

        <Dialog open={newOpen} onOpenChange={setNewOpen}>
          <DialogTrigger
            render={
              <Button className="min-h-[44px] gap-2 rounded-[6px] bg-brand px-5 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]" />
            }
          >
            <Plus className="h-4 w-4" />
            <span>Yeni Rezervasyon</span>
          </DialogTrigger>
          <DialogContent className="border-line bg-paper sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="font-serif text-2xl">
                Telefon / Elle Rezervasyon
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4">
              {branch && Number(partySize) > branch.max_party_online ? (
                <p className="rounded-[6px] border border-brand/40 bg-stone p-3 text-xs text-ink">
                  Not: Online sınır olan {branch.max_party_online} kişinin üzerinde, ancak yönetim kaydı olarak eklenebilir.
                </p>
              ) : null}

              <div className="space-y-1.5">
                <Label htmlFor="new-name">Ad Soyad</Label>
                <Input
                  id="new-name"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Mehmet Kaya"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="new-phone">Telefon</Label>
                  <Input
                    id="new-phone"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="05XX XXX XX XX"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-party">Kişi Sayısı</Label>
                  <Input
                    id="new-party"
                    type="number"
                    min={1}
                    max={50}
                    required
                    value={partySize}
                    onChange={(e) => setPartySize(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="new-date">Tarih</Label>
                  <Input
                    id="new-date"
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-time">Saat</Label>
                  <Input
                    id="new-time"
                    type="time"
                    required
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="new-area">Alan</Label>
                  <select
                    id="new-area"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="h-9 w-full rounded-[6px] border border-input bg-paper px-3 text-sm"
                  >
                    {(branch?.areas ?? ["Salon", "Bahçe"]).map((a) => (
                      <option key={a} value={a}>
                        {a}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="new-source">Kaynak</Label>
                  <select
                    id="new-source"
                    value={source}
                    onChange={(e) =>
                      setSource(e.target.value as "phone" | "walk_in" | "admin")
                    }
                    className="h-9 w-full rounded-[6px] border border-input bg-paper px-3 text-sm"
                  >
                    <option value="phone">Telefon</option>
                    <option value="walk_in">Kapıdan</option>
                    <option value="admin">Yönetim</option>
                  </select>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="new-note">Not</Label>
                <Textarea
                  id="new-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <Button
                type="submit"
                disabled={isPending}
                className="min-h-[44px] w-full rounded-[6px] bg-ink text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
              >
                {isPending ? "Kaydediliyor..." : "Onaylı Olarak Ekle"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-[6px] border border-line bg-paper p-4">
        <div className="flex flex-wrap items-end gap-4">
          <div className="space-y-1">
            <Label htmlFor="res-date-filter" className="text-xs">
              Tarih
            </Label>
            <Input
              id="res-date-filter"
              type="date"
              disabled={showAllDates}
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="h-10 w-44"
            />
          </div>
          <label className="flex min-h-[40px] cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={showAllDates}
              onChange={(e) => setShowAllDates(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            <span>Tüm tarihler</span>
          </label>
          <div className="space-y-1">
            <Label htmlFor="res-status-filter" className="text-xs">
              Durum
            </Label>
            <select
              id="res-status-filter"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="h-10 rounded-[6px] border border-input bg-paper px-3 text-sm"
            >
              <option value="all">Tümü</option>
              <option value="pending">Onay Bekliyor</option>
              <option value="confirmed">Onaylandı</option>
              <option value="completed">Geldi</option>
              <option value="no_show">Gelmedi</option>
              <option value="rejected">Reddedildi</option>
              <option value="cancelled">İptal</option>
            </select>
          </div>
        </div>

        <div className="text-sm text-muted-foreground">
          Listelenen:{" "}
          <strong className="tabular-nums text-ink">{filtered.length}</strong>{" "}
          kayıt · Aktif toplam:{" "}
          <strong className="tabular-nums text-brand">{activeCovers}</strong>{" "}
          kişi
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-[6px] border border-line bg-paper p-10 text-center text-sm text-muted-foreground">
          Seçili filtreye uygun rezervasyon bulunamadı.
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => {
            const meta = STATUS_META[r.status] ?? {
              label: r.status,
              cls: "border-line",
            };
            const currentNote = noteEdits[r.id] ?? r.admin_note;
            return (
              <div
                key={r.id}
                data-testid={`reservation-row-${r.code}`}
                className="rounded-[6px] border border-line bg-paper p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={`rounded-[4px] border ${meta.cls}`}>
                        {meta.label}
                      </Badge>
                      <span className="font-mono text-xs text-muted-foreground">
                        #{r.code}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        · {SOURCE_LABELS[r.source] || r.source}
                      </span>
                    </div>
                    <p className="text-lg font-medium text-ink">
                      {r.guest_name}{" "}
                      <span className="text-brand tabular-nums">
                        ({r.party_size} kişi)
                      </span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <span className="tabular-nums font-medium text-ink">
                        {formatIstanbulDate(r.reserved_at)} ·{" "}
                        {formatIstanbulTime(r.reserved_at)}
                      </span>
                      {r.area ? ` · ${r.area}` : ""} ·{" "}
                      <a
                        href={`tel:${r.phone}`}
                        className="underline hover:text-ink"
                      >
                        {formatPhoneTR(r.phone)}
                      </a>
                      {r.email ? ` · ${r.email}` : ""}
                    </p>
                    {r.note ? (
                      <p className="mt-1 rounded-[4px] bg-stone px-3 py-1.5 text-sm text-ink">
                        Misafir notu: {r.note}
                      </p>
                    ) : null}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => handleStatus(r.id, "confirmed")}
                      data-testid={`confirm-${r.code}`}
                      className="min-h-[38px] gap-1.5 rounded-[6px] border-ink hover:bg-ink hover:text-paper"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Onayla</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => handleStatus(r.id, "rejected")}
                      className="min-h-[38px] gap-1.5 rounded-[6px] border-line text-brand hover:border-brand"
                    >
                      <X className="h-3.5 w-3.5" />
                      <span>Reddet</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => handleStatus(r.id, "completed")}
                      className="min-h-[38px] gap-1.5 rounded-[6px] border-line"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      <span>Geldi</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => handleStatus(r.id, "no_show")}
                      className="min-h-[38px] gap-1.5 rounded-[6px] border-line"
                    >
                      <UserX className="h-3.5 w-3.5" />
                      <span>Gelmedi</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending}
                      onClick={() => handleStatus(r.id, "cancelled")}
                      className="min-h-[38px] gap-1.5 rounded-[6px] border-line"
                    >
                      <Ban className="h-3.5 w-3.5" />
                      <span>İptal</span>
                    </Button>
                    <a
                      href={buildWhatsAppHref(r)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[6px] border border-emerald-700/40 bg-emerald-50 px-3 text-xs font-medium text-emerald-900 hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp&apos;tan Bildir</span>
                    </a>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
                  <Input
                    value={currentNote}
                    onChange={(e) =>
                      setNoteEdits((prev) => ({ ...prev, [r.id]: e.target.value }))
                    }
                    placeholder="İç yönetici notu..."
                    className="h-9 max-w-md text-xs"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={isPending}
                    onClick={() => handleSaveNote(r.id, r.status)}
                    className="h-9 rounded-[6px] border-line text-xs"
                  >
                    Notu Kaydet
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
