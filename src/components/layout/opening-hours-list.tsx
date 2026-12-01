"use client";

import { useSyncExternalStore } from "react";
import {
  DAY_KEYS,
  DAY_NAMES_TR,
  formatDayHoursLabel,
  getIstanbulParts,
  type DayKey,
  type WeeklyHours,
} from "@/lib/hours";

const emptySubscribe = () => () => {};
const getClientTodayKey = (): DayKey | null => getIstanbulParts().isoDow;
const getServerTodayKey = (): DayKey | null => null;

export function OpeningHoursList({
  hours,
  variant = "card",
}: {
  hours: WeeklyHours;
  variant?: "footer" | "card";
}) {
  const todayKey = useSyncExternalStore(
    emptySubscribe,
    getClientTodayKey,
    getServerTodayKey,
  );

  if (variant === "footer") {
    return (
      <dl className="mt-3 space-y-1.5 text-sm">
        {DAY_KEYS.map((key) => {
          const isToday = key === todayKey;
          return (
            <div
              key={key}
              className={`flex justify-between gap-4 rounded-[4px] px-2 py-1 ${
                isToday
                  ? "bg-stone font-medium text-ink"
                  : "text-muted-foreground"
              }`}
            >
              <dt>
                {DAY_NAMES_TR[key]}
                {isToday ? " (Bugün)" : ""}
              </dt>
              <dd className="tabular-nums">
                {formatDayHoursLabel(hours[key])}
              </dd>
            </div>
          );
        })}
      </dl>
    );
  }

  return (
    <dl className="divide-y divide-line rounded-[6px] border border-line bg-paper p-4 text-sm">
      {DAY_KEYS.map((key) => {
        const isToday = key === todayKey;
        return (
          <div
            key={key}
            className={`flex justify-between gap-4 py-2 ${
              isToday ? "font-medium text-brand" : "text-ink"
            }`}
          >
            <dt>
              {DAY_NAMES_TR[key]}
              {isToday ? " (Bugün)" : ""}
            </dt>
            <dd className="tabular-nums">
              {formatDayHoursLabel(hours[key])}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
