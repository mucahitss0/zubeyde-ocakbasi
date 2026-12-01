"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Plus, Trash2 } from "lucide-react";
import type { BranchRow, ClosedDayRow } from "@/types/app";
import {
  DAY_KEYS,
  DAY_NAMES_TR,
  parseWeeklyHours,
  type DayKey,
  type WeeklyHours,
} from "@/lib/hours";
import {
  addClosedDayAction,
  deleteClosedDayAction,
  updateBranchAction,
} from "@/app/admin/(panel)/_actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

const TIME_OPTIONS: string[] = [];
for (let h = 0; h < 24; h++) {
  for (const m of [0, 30]) {
    TIME_OPTIONS.push(
      `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`,
    );
  }
}

export function BranchClient({
  branch,
  closedDays,
}: {
  branch: BranchRow;
  closedDays: ClosedDayRow[];
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [name, setName] = useState(branch.name);
  const [address, setAddress] = useState(branch.address);
  const [district, setDistrict] = useState(branch.district);
  const [city, setCity] = useState(branch.city);
  const [phone, setPhone] = useState(branch.phone);
  const [whatsapp, setWhatsapp] = useState(branch.whatsapp);
  const [mapsEmbedUrl, setMapsEmbedUrl] = useState(branch.maps_embed_url || "");
  const [mapsLink, setMapsLink] = useState(branch.maps_link || "");

  const [hours, setHours] = useState<WeeklyHours>(() =>
    parseWeeklyHours(branch.opening_hours),
  );

  const [reservationsEnabled, setReservationsEnabled] = useState(
    branch.reservations_enabled,
  );
  const [slotMinutes, setSlotMinutes] = useState(String(branch.slot_minutes));
  const [leadMinutes, setLeadMinutes] = useState(String(branch.lead_minutes));
  const [maxDaysAhead, setMaxDaysAhead] = useState(
    String(branch.max_days_ahead),
  );
  const [maxPartyOnline, setMaxPartyOnline] = useState(
    String(branch.max_party_online),
  );
  const [lastSeatingMinutes, setLastSeatingMinutes] = useState(
    String(branch.last_seating_minutes),
  );
  const [maxCoversPerSlot, setMaxCoversPerSlot] = useState(
    branch.max_covers_per_slot !== null ? String(branch.max_covers_per_slot) : "",
  );
  const [autoConfirm, setAutoConfirm] = useState(branch.auto_confirm);
  const [areasText, setAreasText] = useState(branch.areas.join(", "));

  const [newClosedDay, setNewClosedDay] = useState("");
  const [newClosedReason, setNewClosedReason] = useState("");

  function updateDay(key: DayKey, patch: Partial<WeeklyHours[DayKey]>) {
    setHours((prev) => ({
      ...prev,
      [key]: { ...prev[key], ...patch },
    }));
  }

  function copyMondayToAll() {
    const mon = hours["1"];
    setHours((prev) => {
      const next = { ...prev };
      for (const k of DAY_KEYS) {
        next[k] = { ...mon };
      }
      return next;
    });
    toast.success("Pazartesi saatleri tüm günlere kopyalandı.");
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const areas = areasText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    startTransition(async () => {
      const res = await updateBranchAction({
        branchId: branch.id,
        name,
        address,
        district,
        city,
        phone,
        whatsapp,
        mapsEmbedUrl,
        mapsLink,
        openingHours: hours,
        reservationsEnabled,
        slotMinutes: Number(slotMinutes),
        leadMinutes: Number(leadMinutes),
        maxDaysAhead: Number(maxDaysAhead),
        maxPartyOnline: Number(maxPartyOnline),
        lastSeatingMinutes: Number(lastSeatingMinutes),
        maxCoversPerSlot,
        autoConfirm,
        areas,
      });

      if (!res.ok) {
        toast.error(res.message || "Şube ayarları kaydedilemedi.");
        return;
      }
      toast.success(res.message);
      router.refresh();
    });
  }

  function handleAddClosedDay(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await addClosedDayAction({
        branchId: branch.id,
        day: newClosedDay,
        reason: newClosedReason,
      });
      if (!res.ok) {
        toast.error(res.message || "Kapalı gün eklenemedi.");
        return;
      }
      toast.success(res.message);
      setNewClosedDay("");
      setNewClosedReason("");
      router.refresh();
    });
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Şube, Çalışma Saatleri &amp; Rezervasyon
        </p>
        <h1 className="mt-1 font-serif text-3xl text-ink">Şube &amp; Saatler</h1>
      </div>

      <form onSubmit={handleSave} className="space-y-8">
        {/* Contact & Location */}
        <section className="space-y-4 rounded-[6px] border border-line bg-paper p-6">
          <h2 className="font-serif text-xl text-ink">Adres ve İletişim</h2>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="b-name">Şube Adı</Label>
              <Input
                id="b-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-phone">Telefon</Label>
              <Input
                id="b-phone"
                placeholder="05XX XXX XX XX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-wa">WhatsApp Numarası</Label>
              <Input
                id="b-wa"
                placeholder="05XX XXX XX XX"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-1.5 md:col-span-1">
              <Label htmlFor="b-district">İlçe</Label>
              <Input
                id="b-district"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 md:col-span-1">
              <Label htmlFor="b-city">Şehir</Label>
              <Input
                id="b-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
            </div>
            <div className="space-y-1.5 md:col-span-1">
              <Label htmlFor="b-areas">Oturma Alanları (virgülle)</Label>
              <Input
                id="b-areas"
                value={areasText}
                onChange={(e) => setAreasText(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="b-addr">Açık Adres</Label>
            <Input
              id="b-addr"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="b-map-embed">Google Maps Embed URL</Label>
              <Input
                id="b-map-embed"
                type="url"
                placeholder="https://www.google.com/maps/embed?..."
                value={mapsEmbedUrl}
                onChange={(e) => setMapsEmbedUrl(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="b-map-link">Yol Tarifi Linki</Label>
              <Input
                id="b-map-link"
                type="url"
                placeholder="https://maps.google.com/?q=..."
                value={mapsLink}
                onChange={(e) => setMapsLink(e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Weekly Opening Hours */}
        <section className="space-y-4 rounded-[6px] border border-line bg-paper p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl text-ink">
                Haftalık Çalışma Saatleri
              </h2>
              <p className="text-xs text-muted-foreground">
                Kapanış saati açılıştan önceyse (ör. 12:00 – 01:00), ertesi gün kapanışı olarak işlenir.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={copyMondayToAll}
              className="gap-1.5"
            >
              <Copy className="h-3.5 w-3.5" />
              <span>Tüm Günlere Kopyala</span>
            </Button>
          </div>

          <div className="divide-y divide-line">
            {DAY_KEYS.map((key) => {
              const cfg = hours[key];
              return (
                <div
                  key={key}
                  data-testid={`hours-row-${key}`}
                  className="grid grid-cols-1 items-center gap-3 py-3 sm:grid-cols-12"
                >
                  <div className="font-medium text-ink sm:col-span-3">
                    {DAY_NAMES_TR[key]}
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-3">
                    <Switch
                      checked={!cfg.closed}
                      onCheckedChange={(open) =>
                        updateDay(key, { closed: !open })
                      }
                      aria-label={`${DAY_NAMES_TR[key]} açık/kapalı`}
                    />
                    <span className="text-sm text-muted-foreground">
                      {cfg.closed ? "Kapalı" : "Açık"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-6">
                    <select
                      disabled={cfg.closed}
                      value={cfg.open}
                      aria-label={`${DAY_NAMES_TR[key]} açılış`}
                      onChange={(e) => updateDay(key, { open: e.target.value })}
                      className="h-9 rounded-[6px] border border-input bg-paper px-3 text-sm tabular-nums disabled:opacity-40"
                    >
                      {TIME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                    <span className="text-muted-foreground">–</span>
                    <select
                      disabled={cfg.closed}
                      value={cfg.close}
                      aria-label={`${DAY_NAMES_TR[key]} kapanış`}
                      onChange={(e) => updateDay(key, { close: e.target.value })}
                      className="h-9 rounded-[6px] border border-input bg-paper px-3 text-sm tabular-nums disabled:opacity-40"
                    >
                      {TIME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Reservation Rules */}
        <section className="space-y-4 rounded-[6px] border border-line bg-paper p-6">
          <h2 className="font-serif text-xl text-ink">Rezervasyon Kuralları</h2>

          <div className="flex flex-wrap gap-6">
            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <Switch
                checked={reservationsEnabled}
                onCheckedChange={setReservationsEnabled}
              />
              <span>Online Rezervasyon Açık</span>
            </label>

            <label className="flex cursor-pointer items-center gap-3 text-sm">
              <Switch
                checked={autoConfirm}
                onCheckedChange={setAutoConfirm}
              />
              <span>Talepleri Otomatik Onayla</span>
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <Label htmlFor="r-slot">Saat Aralığı (Dakika)</Label>
              <select
                id="r-slot"
                value={slotMinutes}
                onChange={(e) => setSlotMinutes(e.target.value)}
                className="h-9 w-full rounded-[6px] border border-input bg-paper px-3 text-sm"
              >
                <option value="15">15 dakika</option>
                <option value="30">30 dakika</option>
                <option value="60">60 dakika</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="r-lead">En Az Önceden (Dakika)</Label>
              <Input
                id="r-lead"
                type="number"
                min={0}
                value={leadMinutes}
                onChange={(e) => setLeadMinutes(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="r-days">En Fazla Kaç Gün İleri</Label>
              <Input
                id="r-days"
                type="number"
                min={1}
                max={365}
                value={maxDaysAhead}
                onChange={(e) => setMaxDaysAhead(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="r-party">Online Maks. Kişi Sayısı</Label>
              <Input
                id="r-party"
                type="number"
                min={1}
                max={50}
                value={maxPartyOnline}
                onChange={(e) => setMaxPartyOnline(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="r-last">
                Son Kabul (Kapanıştan Kaç Dk Önce)
              </Label>
              <Input
                id="r-last"
                type="number"
                min={0}
                max={240}
                value={lastSeatingMinutes}
                onChange={(e) => setLastSeatingMinutes(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="r-cap">
                Slot Başı Maks. Kişi (Boş = Sınırsız)
              </Label>
              <Input
                id="r-cap"
                type="number"
                min={1}
                placeholder="Sınırsız"
                value={maxCoversPerSlot}
                onChange={(e) => setMaxCoversPerSlot(e.target.value)}
              />
            </div>
          </div>
        </section>

        <Button
          type="submit"
          disabled={isPending}
          data-testid="save-branch-btn"
          className="min-h-[44px] rounded-[6px] bg-brand px-8 text-xs uppercase tracking-[0.08em] text-white transition-colors hover:bg-[#133863]"
        >
          {isPending ? "Kaydediliyor..." : "Şube ve Saat Ayarlarını Kaydet"}
        </Button>
      </form>

      {/* Closed Days */}
      <section className="space-y-4 rounded-[6px] border border-line bg-paper p-6">
        <h2 className="font-serif text-xl text-ink">Özel Kapalı Günler</h2>
        <form
          onSubmit={handleAddClosedDay}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="space-y-1">
            <Label htmlFor="cd-day" className="text-xs">
              Tarih
            </Label>
            <Input
              id="cd-day"
              type="date"
              required
              value={newClosedDay}
              onChange={(e) => setNewClosedDay(e.target.value)}
              className="w-44"
            />
          </div>
          <div className="min-w-[200px] flex-1 space-y-1">
            <Label htmlFor="cd-reason" className="text-xs">
              Açıklama (Opsiyonel)
            </Label>
            <Input
              id="cd-reason"
              placeholder="Örn. Bayram 1. günü / Özel davet"
              value={newClosedReason}
              onChange={(e) => setNewClosedReason(e.target.value)}
            />
          </div>
          <Button
            type="submit"
            disabled={isPending}
            variant="outline"
            className="min-h-[40px] gap-1.5"
          >
            <Plus className="h-4 w-4" />
            <span>Kapalı Gün Ekle</span>
          </Button>
        </form>

        {closedDays.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            Eklenmiş özel kapalı gün yok.
          </p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {closedDays.map((cd) => (
              <li
                key={cd.id}
                className="flex items-center justify-between py-2.5"
              >
                <span>
                  <strong className="tabular-nums">{cd.day}</strong>
                  {cd.reason ? ` — ${cd.reason}` : ""}
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={isPending}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await deleteClosedDayAction(cd.id);
                      if (res.ok) toast.success(res.message);
                      router.refresh();
                    })
                  }
                >
                  <Trash2 className="h-3.5 w-3.5 text-brand" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
