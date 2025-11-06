import { fromTable } from "./supabase";

const FREQUENCY_MAP: Record<string, number> = {
  daily: 1,
  weekly: 7,
  biweekly: 14,
  monthly: 30,
  bimonthly: 60,
  quarterly: 90,
  semiannual: 182,
  annual: 365,
};

function normalizeFrequency(frequency: number | string) {
  if (typeof frequency === "number") {
    return frequency;
  }

  const normalizedKey = frequency.trim().toLowerCase();
  return FREQUENCY_MAP[normalizedKey];
}

function normalizeDate(input?: string | Date | null) {
  if (!input) {
    return new Date();
  }

  if (input instanceof Date) {
    return input;
  }

  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid date value supplied: ${input}`);
  }

  return parsed;
}

function formatAsKey(date: Date) {
  return date.toISOString().split("T")[0];
}

function setToStartOfDay(date: Date) {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

async function fetchHolidaySet() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data, error } = await (fromTable("holidays") as any).select("date");
  const holidaySet = new Set<string>();
  if (error || !data) return holidaySet;

  for (const row of data as Array<{ date?: string }>) {
    if (!row.date) continue;
    // If it's a Postgres 'date' column, Supabase returns YYYY-MM-DD string.
    const parsed = new Date(row.date);
    if (!Number.isNaN(parsed.getTime())) {
      holidaySet.add(formatAsKey(parsed));
    }
  }
  return holidaySet;
}

function isWeekend(date: Date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export async function calculateNextPMDate(lastPMDate: string | Date | null, frequency: number | string) {
  const days = normalizeFrequency(frequency);
  if (!days || days <= 0) {
    throw new Error("PM frequency must resolve to a positive number of days.");
  }

  const baseDate = setToStartOfDay(normalizeDate(lastPMDate));
  const targetDate = setToStartOfDay(new Date(baseDate.getTime()));
  targetDate.setDate(targetDate.getDate() + days);

  try {
    const holidaySet = await fetchHolidaySet();

    while (isWeekend(targetDate) || holidaySet.has(formatAsKey(targetDate))) {
      targetDate.setDate(targetDate.getDate() + 1);
    }
  } catch (error) {
    console.error("Failed to fetch holidays; proceeding without exclusions.", error);
    while (isWeekend(targetDate)) {
      targetDate.setDate(targetDate.getDate() + 1);
    }
  }

  return targetDate;
}
