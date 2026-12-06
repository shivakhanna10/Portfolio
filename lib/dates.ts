// Every date-derived value on the site is computed here, never typed by hand.
import type { YearMonth } from "@/content/types";

function parseYearMonth(value: YearMonth): { year: number; month: number } {
  const [year, month] = value.split("-").map(Number);
  return { year, month };
}

/** Whole years since `startYear`, counting the start year as year zero. */
export function yearsSince(startYear: number, now: Date): number {
  return Math.max(0, now.getFullYear() - startYear);
}

/**
 * Inclusive month count between two YYYY-MM values, formatted like "3 yrs 9 mos".
 * Inclusive because a role from Jun 2021 to Feb 2025 covers both of those months.
 */
export function formatDuration(start: YearMonth, end: YearMonth | null, now: Date): string {
  const s = parseYearMonth(start);
  const e = end ? parseYearMonth(end) : { year: now.getFullYear(), month: now.getMonth() + 1 };
  const total = Math.max(1, (e.year - s.year) * 12 + (e.month - s.month) + 1);
  const years = Math.floor(total / 12);
  const months = total % 12;
  const parts: string[] = [];
  if (years) parts.push(`${years} ${years === 1 ? "yr" : "yrs"}`);
  if (months) parts.push(`${months} ${months === 1 ? "mo" : "mos"}`);
  return parts.join(" ");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Labels for a role's start and end: "2021" / "2025" across years, but
 * "May" / "Jul 2026" within one year (so short stints don't read "2026 — 2026").
 */
export function roleDateLabels(start: YearMonth, end: YearMonth | null): { start: string; end: string } {
  const s = parseYearMonth(start);
  if (!end) return { start: String(s.year), end: "Now" };
  const e = parseYearMonth(end);
  if (s.year !== e.year) return { start: String(s.year), end: String(e.year) };
  return { start: MONTHS[s.month - 1]!, end: `${MONTHS[e.month - 1]} ${e.year}` };
}

/** "Mar 14, 2026" — always UTC so build machines in any timezone agree. */
export function formatPostDate(iso: string): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${iso}T00:00:00Z`));
}
