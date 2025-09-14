import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import dayjs from "./dayjs";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function eachMonthOfInterval({
  start,
  end,
}: {
  start: Date;
  end: Date;
}) {
  const startDate = dayjs(start);
  const endDate = dayjs(end);
  const months: Date[] = [];

  let current = startDate;
  while (current.isBefore(endDate) || current.isSame(endDate, "month")) {
    months.push(current.toDate());
    current = current.add(1, "month");
  }

  return months;
}

export function formatDateLong(date: Date) {
  return date.toLocaleString("default", {
    weekday: "long",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}
