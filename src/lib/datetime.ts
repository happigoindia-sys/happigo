import { addMinutes, format, startOfDay } from "date-fns";
import { fromZonedTime, toZonedTime } from "date-fns-tz";
import { getEnv } from "@/lib/env";

export function appTz() {
  return getEnv().APP_TIMEZONE;
}

export function zonedDate(date: Date) {
  return toZonedTime(date, appTz());
}

export function dateKey(date: Date) {
  return format(zonedDate(date), "yyyy-MM-dd");
}

export function minutesToTimeLabel(minutes: number) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const d = new Date(2000, 0, 1, h, m);
  return format(d, "h:mm a");
}

export function combineDateAndMinutes(localDate: Date, minutesFromMidnight: number) {
  const local = startOfDay(toZonedTime(localDate, appTz()));
  return fromZonedTime(addMinutes(local, minutesFromMidnight), appTz());
}
