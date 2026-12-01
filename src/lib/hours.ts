import type { BranchRow, ClosedDayRow } from "@/types/app";

export type DayHours = {
  closed: boolean;
  open: string; // "HH:MM"
  close: string; // "HH:MM"
};

export type DayKey = "1" | "2" | "3" | "4" | "5" | "6" | "7";

export type WeeklyHours = Record<DayKey, DayHours>;

export const DAY_KEYS: DayKey[] = ["1", "2", "3", "4", "5", "6", "7"];

export const DAY_NAMES_TR: Record<DayKey, string> = {
  "1": "Pazartesi",
  "2": "Salı",
  "3": "Çarşamba",
  "4": "Perşembe",
  "5": "Cuma",
  "6": "Cumartesi",
  "7": "Pazar",
};

const SCHEMA_DAYS: Record<DayKey, string> = {
  "1": "Monday",
  "2": "Tuesday",
  "3": "Wednesday",
  "4": "Thursday",
  "5": "Friday",
  "6": "Saturday",
  "7": "Sunday",
};

const DEFAULT_DAY: DayHours = { closed: false, open: "12:00", close: "00:00" };

export function parseWeeklyHours(raw: unknown): WeeklyHours {
  const obj =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const result = {} as WeeklyHours;
  for (const key of DAY_KEYS) {
    const entry = obj[key];
    if (entry && typeof entry === "object") {
      const e = entry as Record<string, unknown>;
      result[key] = {
        closed: Boolean(e.closed),
        open: typeof e.open === "string" && /^\d{2}:\d{2}$/.test(e.open) ? e.open : DEFAULT_DAY.open,
        close: typeof e.close === "string" && /^\d{2}:\d{2}$/.test(e.close) ? e.close : DEFAULT_DAY.close,
      };
    } else {
      result[key] = { ...DEFAULT_DAY };
    }
  }
  return result;
}

export function hhmmToMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

export function minutesToHHMM(totalMinutes: number): string {
  const norm = ((totalMinutes % 1440) + 1440) % 1440;
  const h = Math.floor(norm / 60);
  const m = norm % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

export function formatDayHoursLabel(day: DayHours): string {
  if (day.closed) return "Kapalı";
  const openMin = hhmmToMinutes(day.open);
  const closeMin = hhmmToMinutes(day.close);
  if (closeMin <= openMin && day.close !== "00:00") {
    return `${day.open} – ${day.close} (ertesi gün)`;
  }
  return `${day.open} – ${day.close}`;
}

/**
 * Turkey uses permanent UTC+3 (no DST since 2016).
 */
export function getIstanbulParts(date: Date = new Date()) {
  const shifted = new Date(date.getTime() + 3 * 60 * 60 * 1000);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1;
  const day = shifted.getUTCDate();
  const hour = shifted.getUTCHours();
  const minute = shifted.getUTCMinutes();
  const jsDow = shifted.getUTCDay(); // 0=Sun..6=Sat
  const isoDow = String(jsDow === 0 ? 7 : jsDow) as DayKey;
  const dateISO = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  return {
    dateISO,
    isoDow,
    minutes: hour * 60 + minute,
  };
}

export function addDaysISO(dateISO: string, days: number): string {
  const [y, m, d] = dateISO.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, "0")}-${String(dt.getUTCDate()).padStart(2, "0")}`;
}

export function getIsoDowForDate(dateISO: string): DayKey {
  const [y, m, d] = dateISO.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  const jsDow = dt.getUTCDay();
  return String(jsDow === 0 ? 7 : jsDow) as DayKey;
}

export function isOpenNow(
  branch: Pick<BranchRow, "opening_hours">,
  closedDays: Pick<ClosedDayRow, "day">[] = [],
  now: Date = new Date(),
): boolean {
  const hours = parseWeeklyHours(branch.opening_hours);
  const closedSet = new Set(closedDays.map((c) => c.day));
  const { dateISO, isoDow, minutes } = getIstanbulParts(now);

  // Check spillover from yesterday
  const yesterdayISO = addDaysISO(dateISO, -1);
  if (!closedSet.has(yesterdayISO)) {
    const yDow = getIsoDowForDate(yesterdayISO);
    const yCfg = hours[yDow];
    if (!yCfg.closed) {
      const yOpen = hhmmToMinutes(yCfg.open);
      const yClose = hhmmToMinutes(yCfg.close);
      if (yClose <= yOpen && minutes < yClose) {
        return true;
      }
    }
  }

  // Check today's window
  if (closedSet.has(dateISO)) {
    return false;
  }
  const tCfg = hours[isoDow];
  if (tCfg.closed) return false;
  const tOpen = hhmmToMinutes(tCfg.open);
  let tClose = hhmmToMinutes(tCfg.close);
  if (tClose <= tOpen) {
    tClose += 1440;
  }
  return minutes >= tOpen && minutes < tClose;
}

export interface ReservationSlot {
  time: string; // "HH:MM"
  label: string; // e.g. "19:30" or "00:30 (gece)"
  reservedAt: string; // ISO string with +03:00
}

export function toReservedAt(
  dateISO: string,
  time: string,
  openTime: string,
): string {
  const targetMin = hhmmToMinutes(time);
  const openMin = hhmmToMinutes(openTime);
  const calendarDate =
    targetMin < openMin ? addDaysISO(dateISO, 1) : dateISO;
  return `${calendarDate}T${time}:00+03:00`;
}

export function getSlotsForBusinessDay(
  branch: Pick<
    BranchRow,
    | "opening_hours"
    | "slot_minutes"
    | "lead_minutes"
    | "max_days_ahead"
    | "last_seating_minutes"
    | "reservations_enabled"
  >,
  dateISO: string,
  closedDays: Pick<ClosedDayRow, "day">[] = [],
  now: Date = new Date(),
): ReservationSlot[] {
  if (!branch.reservations_enabled) return [];

  const closedSet = new Set(closedDays.map((c) => c.day));
  if (closedSet.has(dateISO)) return [];

  const { dateISO: todayISO } = getIstanbulParts(now);
  const maxDateISO = addDaysISO(todayISO, branch.max_days_ahead);
  if (dateISO < todayISO || dateISO > maxDateISO) {
    return [];
  }

  const hours = parseWeeklyHours(branch.opening_hours);
  const dow = getIsoDowForDate(dateISO);
  const cfg = hours[dow];
  if (!cfg || cfg.closed) return [];

  const openMin = hhmmToMinutes(cfg.open);
  let closeMin = hhmmToMinutes(cfg.close);
  if (closeMin <= openMin) {
    closeMin += 1440;
  }

  const lastSeatingMin = closeMin - branch.last_seating_minutes;
  if (lastSeatingMin < openMin) return [];

  const minAllowedMs = now.getTime() + branch.lead_minutes * 60_000;
  const slots: ReservationSlot[] = [];
  const step = branch.slot_minutes || 30;

  for (let m = openMin; m <= lastSeatingMin; m += step) {
    const time = minutesToHHMM(m);
    const reservedAt = toReservedAt(dateISO, time, cfg.open);
    if (new Date(reservedAt).getTime() < minAllowedMs) {
      continue;
    }
    const isNextDay = m >= 1440;
    slots.push({
      time,
      label: isNextDay ? `${time} (gece)` : time,
      reservedAt,
    });
  }

  return slots;
}

export function formatIstanbulDate(iso: string | Date): string {
  const dt = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(dt);
}

export function formatIstanbulDateTime(iso: string | Date): string {
  const dt = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(dt);
}

export function formatIstanbulTime(iso: string | Date): string {
  const dt = typeof iso === "string" ? new Date(iso) : iso;
  return new Intl.DateTimeFormat("tr-TR", {
    timeZone: "Europe/Istanbul",
    hour: "2-digit",
    minute: "2-digit",
  }).format(dt);
}

export function getOpeningHoursSpecification(branch: Pick<BranchRow, "opening_hours">) {
  const hours = parseWeeklyHours(branch.opening_hours);
  return DAY_KEYS.filter((k) => !hours[k].closed).map((k) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: SCHEMA_DAYS[k],
    opens: hours[k].open,
    closes: hours[k].close,
  }));
}
