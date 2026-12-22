import { addDays, format, parseISO, differenceInCalendarDays } from "date-fns";

export const VIDEO_TYPES = [
  "Promo / Ad",
  "Interview",
  "Social media reel",
  "YouTube video",
  "Event",
  "Other",
] as const;

export const STATUSES = ["In progress", "Delivered"] as const;
export type ProjectStatus = (typeof STATUSES)[number];

/** Dates are compared as yyyy-MM-dd strings, which sort chronologically. */
export function toISODate(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function weekAheadISO(today: string): string {
  return toISODate(addDays(parseISO(today), 7));
}

/** Overdue: the deadline has passed and the project is still in progress. */
export function isOverdue(project: { deadline: string; status: string }, today: string): boolean {
  return project.status === "In progress" && project.deadline < today;
}

/** Due soon: the deadline is today or within the next 7 days. */
export function isDueWithinWeek(deadline: string, today: string): boolean {
  return deadline >= today && deadline <= weekAheadISO(today);
}

export function toggledStatus(status: string): ProjectStatus {
  return status === "Delivered" ? "In progress" : "Delivered";
}

export function formatDeadline(deadline: string): string {
  return format(parseISO(deadline), "d MMM yyyy");
}

export function deadlineHint(deadline: string, today: string): string {
  const days = differenceInCalendarDays(parseISO(deadline), parseISO(today));
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days > 1) return `Due in ${days} days`;
  if (days === -1) return "1 day late";
  return `${Math.abs(days)} days late`;
}

const eur = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });

export function formatPrice(price: number | null): string {
  return price === null ? "—" : eur.format(price);
}
